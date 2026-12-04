import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  evaluateSubmission,
  isGeminiConfigured,
  UnlearnedSubTopicOption,
} from "@/lib/gemini";
import { prisma } from "@/lib/prisma";

const MAX_CODE_BYTES = 100_000;

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function scaleToRubric(raw: {
  correctnessScore: number;
  efficiencyScore: number;
  readabilityScore: number;
  edgeCaseScore: number;
}) {
  const correctnessScore = clampInt((raw.correctnessScore / 25) * 4, 0, 4);
  const efficiencyScore = clampInt((raw.efficiencyScore / 25) * 2, 0, 2);
  const readabilityScore = clampInt((raw.readabilityScore / 25) * 2, 0, 2);
  const edgeCaseScore = clampInt((raw.edgeCaseScore / 25) * 2, 0, 2);
  const totalScore =
    correctnessScore + efficiencyScore + readabilityScore + edgeCaseScore;

  return {
    correctnessScore,
    efficiencyScore,
    readabilityScore,
    edgeCaseScore,
    totalScore,
  };
}

interface KBSubTopicDetail extends UnlearnedSubTopicOption {
  code?: string | null;
  exampleCode?: string | null;
  commonMistakes?: string | null;
}

function deterministicEvaluate(
  code: string,
  unlearnedSubTopics: KBSubTopicDetail[]
) {
  const trimmed = code.trim();
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);

  const hasDefOrClass = /\b(def|class)\s+\w+/.test(trimmed);
  const hasReturn = /\breturn\b/.test(trimmed);
  const hasLoopOrComp =
    /\b(for|while)\b/.test(trimmed) || /\[.+\s+for\s+.+\]/.test(trimmed);
  const hasEdgeGuard =
    /\bif\s+not\b|\blen\s*\(|\btry\b|\bexcept\b|\braise\b|\bisinstance\b|==\s*0|<=\s*0|\bis\s+None\b/.test(
      trimmed
    );
  const hasReadability =
    /"""|'''|#/.test(trimmed) ||
    /->\s*\w+/.test(trimmed) ||
    lines.length >= 4;

  const correctnessScore = hasDefOrClass && hasReturn ? 4 : hasDefOrClass || hasReturn ? 3 : 2;
  const efficiencyScore = hasLoopOrComp && lines.length <= 45 ? 2 : 1;
  const readabilityScore = hasReadability ? 2 : 1;
  const edgeCaseScore = hasEdgeGuard ? 2 : 1;
  const totalScore =
    correctnessScore + efficiencyScore + readabilityScore + edgeCaseScore;

  const notes: string[] = [];
  if (!hasDefOrClass || !hasReturn) {
    notes.push(
      "- Wrap your solution in a clearly named function with an explicit `return` value so it is easy to test and reuse."
    );
  } else {
    notes.push(
      "- Good structure: your function definition and return flow are clear and directly address the prompt."
    );
  }

  if (!hasEdgeGuard) {
    notes.push(
      "- Add boundary checks (such as empty inputs, `None`, or invalid numbers) at the top of your function to avoid runtime crashes."
    );
  } else {
    notes.push(
      "- Nice defensive checks for edge cases and boundary conditions."
    );
  }

  if (!hasReadability) {
    notes.push(
      "- Add type hints (e.g. `-> dict`) or a short docstring so another developer can understand inputs/outputs at a glance."
    );
  } else {
    notes.push(
      "- Clean formatting and readable naming make the logic easy to follow."
    );
  }

  const suggested = unlearnedSubTopics[0] ?? null;
  const suggestedSummary = suggested
    ? [
        suggested.summary,
        suggested.bestPractices ? `Best Practice: ${suggested.bestPractices}` : null,
      ]
        .filter(Boolean)
        .join(" ") ||
      `Learning "${suggested.name}" (${suggested.topicName}) will help you write cleaner, more expressive Python.`
    : null;

  return {
    correctnessScore,
    efficiencyScore,
    readabilityScore,
    edgeCaseScore,
    totalScore,
    revisionNotes: notes.join("\n"),
    suggestedSubTopicId: suggested?.id ?? null,
    suggestedSummary,
  };
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let problemId = "";
    let code = "";
    let fileName = "solution.py";

    const contentType = req.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      problemId = String(formData.get("problemId") ?? "").trim();
      const file = formData.get("file");

      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "Please attach a .py or .txt file." },
          { status: 400 }
        );
      }

      const lowerName = file.name.toLowerCase();
      if (!lowerName.endsWith(".py") && !lowerName.endsWith(".txt")) {
        return NextResponse.json(
          { error: "Only .py and .txt files are supported." },
          { status: 400 }
        );
      }

      if (file.size > MAX_CODE_BYTES) {
        return NextResponse.json(
          { error: "Uploaded file is too large (max 100 KB)." },
          { status: 400 }
        );
      }

      fileName = file.name;
      code = await file.text();
    } else {
      const body = (await req.json()) as {
        problemId?: string;
        code?: string;
        fileName?: string;
      };
      problemId = String(body.problemId ?? "").trim();
      code = String(body.code ?? "");
      if (body.fileName?.trim()) {
        fileName = body.fileName.trim();
      }
    }

    if (!problemId) {
      return NextResponse.json(
        { error: "problemId is required." },
        { status: 400 }
      );
    }

    if (!code.trim()) {
      return NextResponse.json(
        { error: "Code submission cannot be empty." },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(code, "utf8") > MAX_CODE_BYTES) {
      return NextResponse.json(
        { error: "Code submission is too large (max 100 KB)." },
        { status: 400 }
      );
    }

    const problem = await prisma.practiceProblem.findFirst({
      where: { id: problemId, userId: user.id },
      include: { subject: true },
    });

    if (!problem) {
      return NextResponse.json(
        { error: "Practice problem not found." },
        { status: 404 }
      );
    }

    const [allSubTopics, userSkills] = await Promise.all([
      prisma.subTopic.findMany({
        where: { topic: { subjectId: problem.subjectId } },
        include: { topic: true },
        orderBy: [{ topic: { order: "asc" } }, { order: "asc" }],
      }),
      prisma.userSkill.findMany({
        where: { userId: user.id },
        select: { subTopicId: true },
      }),
    ]);

    const learnedSet = new Set(userSkills.map((s) => s.subTopicId));
    const unlearnedSubTopics: KBSubTopicDetail[] = allSubTopics
      .filter((st) => !learnedSet.has(st.id))
      .map((st) => ({
        id: st.id,
        code: st.code,
        name: st.name,
        topicName: st.topic.name,
        summary: st.summary,
        bestPractices: st.bestPractices,
        exampleCode: st.exampleCode,
        commonMistakes: st.commonMistakes,
      }));

    let targetSubTopics: string[] = [];
    try {
      const parsed = JSON.parse(problem.targetSubTopicsJson);
      if (Array.isArray(parsed)) targetSubTopics = parsed.map(String);
    } catch {
      targetSubTopics = [];
    }

    const targetLower = targetSubTopics.map((t) => t.toLowerCase());
    const relevantKb = allSubTopics
      .filter((st) =>
        targetLower.some(
          (t) => st.name.toLowerCase().includes(t) || t.includes(st.name.toLowerCase())
        )
      )
      .slice(0, 4);
    const knowledgeContext = relevantKb
      .map((st) =>
        [
          `[${st.code ?? ""} ${st.name}]`,
          st.summary ? `Summary: ${st.summary}` : null,
          st.commonMistakes ? `Common Mistakes: ${st.commonMistakes}` : null,
          st.bestPractices ? `Best Practices: ${st.bestPractices}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      )
      .join("\n\n");

    let isDemoMode = false;
    let evaluation: {
      correctnessScore: number;
      efficiencyScore: number;
      readabilityScore: number;
      edgeCaseScore: number;
      totalScore: number;
      revisionNotes: string;
      suggestedSubTopicId: string | null;
      suggestedSummary: string | null;
    };

    if (isGeminiConfigured()) {
      try {
        const raw = await evaluateSubmission({
          subjectName: problem.subject.name,
          problemTitle: problem.title,
          problemPrompt: problem.prompt,
          targetSubTopics,
          code,
          fileName,
          unlearnedSubTopics,
          knowledgeContext,
        });
        const scaled = scaleToRubric(raw);

        // Ensure we suggest one unlearned sub-topic if any remain
        const fallbackSuggestedId =
          raw.suggestedSubTopicId ?? unlearnedSubTopics[0]?.id ?? null;
        const matchedSuggested = unlearnedSubTopics.find(
          (s) => s.id === fallbackSuggestedId
        );
        const fallbackSummary =
          raw.suggestedSummary ??
          (matchedSuggested?.summary ||
            (fallbackSuggestedId
              ? `Explore this next topic to expand your ${problem.subject.name} toolkit.`
              : null));

        evaluation = {
          ...scaled,
          revisionNotes: raw.revisionNotes,
          suggestedSubTopicId: fallbackSuggestedId,
          suggestedSummary: fallbackSummary,
        };
      } catch (geminiErr) {
        console.error("Gemini evaluation failed, falling back:", geminiErr);
        evaluation = deterministicEvaluate(code, unlearnedSubTopics);
        isDemoMode = true;
      }
    } else {
      evaluation = deterministicEvaluate(code, unlearnedSubTopics);
      isDemoMode = true;
    }

    const saved = await prisma.submission.create({
      data: {
        problemId: problem.id,
        userId: user.id,
        code,
        fileName,
        totalScore: evaluation.totalScore,
        correctnessScore: evaluation.correctnessScore,
        efficiencyScore: evaluation.efficiencyScore,
        readabilityScore: evaluation.readabilityScore,
        edgeCaseScore: evaluation.edgeCaseScore,
        revisionNotes: evaluation.revisionNotes,
        suggestedSubTopicId: evaluation.suggestedSubTopicId,
        suggestedSummary: evaluation.suggestedSummary,
      },
      include: {
        suggestedSubTopic: {
          include: { topic: true },
        },
      },
    });

    return NextResponse.json({
      isDemoMode,
      submission: {
        id: saved.id,
        problemId: saved.problemId,
        code: saved.code,
        fileName: saved.fileName,
        totalScore: saved.totalScore,
        correctnessScore: saved.correctnessScore,
        efficiencyScore: saved.efficiencyScore,
        readabilityScore: saved.readabilityScore,
        edgeCaseScore: saved.edgeCaseScore,
        revisionNotes: saved.revisionNotes,
        suggestedSubTopicId: saved.suggestedSubTopicId,
        suggestedSubTopicName: saved.suggestedSubTopic?.name ?? null,
        suggestedTopicName: saved.suggestedSubTopic?.topic.name ?? null,
        suggestedSummary: saved.suggestedSummary,
        suggestedExampleCode: saved.suggestedSubTopic?.exampleCode ?? null,
        suggestedCommonMistakes: saved.suggestedSubTopic?.commonMistakes ?? null,
        suggestedBestPractices: saved.suggestedSubTopic?.bestPractices ?? null,
        suggestedDifficulty: saved.suggestedSubTopic?.difficulty ?? null,
        alreadyLearned: false,
        createdAt: saved.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/practice/submit error:", error);
    return NextResponse.json(
      { error: "Failed to evaluate submission." },
      { status: 500 }
    );
  }
}
