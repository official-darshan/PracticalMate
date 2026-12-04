import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { askAiMentor, isGeminiConfigured } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";

interface KBSubTopicRecord {
  code: string | null;
  name: string;
  summary: string | null;
  exampleCode: string | null;
  commonMistakes: string | null;
  bestPractices: string | null;
  difficulty: string;
  topic: { name: string };
}

function retrieveRelevantKB(
  question: string,
  allSubTopics: KBSubTopicRecord[]
): KBSubTopicRecord[] {
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9_+*/=]+/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  if (words.length === 0) return [];

  const scored = allSubTopics
    .map((st) => {
      const hay = `${st.code ?? ""} ${st.name} ${st.topic.name} ${st.summary ?? ""} ${st.commonMistakes ?? ""}`.toLowerCase();
      let score = 0;
      for (const w of words) {
        if (st.name.toLowerCase().includes(w)) score += 5;
        else if (st.topic.name.toLowerCase().includes(w)) score += 3;
        else if (hay.includes(w)) score += 1;
      }
      return { st, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => item.st);
}

function formatKBContext(entries: KBSubTopicRecord[]): string {
  return entries
    .map((st) =>
      [
        `${st.code ? st.code + " " : ""}${st.name} (${st.topic.name} · ${st.difficulty})`,
        st.summary ? `Summary: ${st.summary}` : null,
        st.exampleCode ? `Example:\n${st.exampleCode}` : null,
        st.commonMistakes ? `Common Mistakes: ${st.commonMistakes}` : null,
        st.bestPractices ? `Best Practices: ${st.bestPractices}` : null,
      ]
        .filter(Boolean)
        .join("\n")
    )
    .join("\n\n---\n\n");
}

function buildDemoMentorReply(
  question: string,
  learnedSubTopics: string[],
  kbMatches: KBSubTopicRecord[]
): string {
  const learnedNote =
    learnedSubTopics.length > 0
      ? `Based on your Python progress (${learnedSubTopics.slice(0, 3).join(", ")}), here is what our Python Knowledge Base says:`
      : "Here is a clear answer from your Python Knowledge Base:";

  if (kbMatches.length > 0) {
    const primary = kbMatches[0];
    const parts = [
      `${learnedNote}`,
      `${primary.code ? `[${primary.code}] ` : ""}${primary.name} (${primary.topic.name})`,
      primary.summary || "",
      primary.exampleCode ? `Example:\n${primary.exampleCode}` : null,
      primary.commonMistakes ? `Watch out for: ${primary.commonMistakes}` : null,
      primary.bestPractices ? `Best practice: ${primary.bestPractices}` : null,
    ].filter(Boolean);

    if (kbMatches.length > 1) {
      const related = kbMatches
        .slice(1)
        .map((m) => `${m.code ? m.code + " " : ""}${m.name}`)
        .join(" · ");
      parts.push(`Related topics to explore: ${related}`);
    }

    return parts.join("\n\n");
  }

  return `${learnedNote}\n\nBreak your Python problem into three small steps: (1) check what inputs you receive, (2) transform or filter the data using clear variable names, and (3) return the final result.\n\n(Tip: Add GEMINI_API_KEY to .env anytime for deeper interactive explanations.)`;
}

export async function POST(request: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const question =
      body && typeof body.question === "string" ? body.question.trim() : "";

    if (!question) {
      return NextResponse.json(
        { error: "Type a question first so your Coding Mentor knows how to help!" },
        { status: 400 }
      );
    }

    const [userSkills, allSubTopics] = await Promise.all([
      prisma.userSkill.findMany({
        where: { userId: sessionUser.id },
        include: {
          subTopic: {
            include: {
              topic: {
                include: { subject: true },
              },
            },
          },
        },
      }),
      prisma.subTopic.findMany({
        select: {
          code: true,
          name: true,
          summary: true,
          exampleCode: true,
          commonMistakes: true,
          bestPractices: true,
          difficulty: true,
          topic: { select: { name: true } },
        },
      }),
    ]);

    const learnedSubTopics = userSkills.map((s) => s.subTopic.name);
    const subjectName =
      userSkills[0]?.subTopic.topic.subject.name || "Python";

    const kbMatches = retrieveRelevantKB(question, allSubTopics);
    const knowledgeContext = formatKBContext(kbMatches);

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          answer: buildDemoMentorReply(question, learnedSubTopics, kbMatches),
          demoMode: true,
        },
        { status: 200 }
      );
    }

    try {
      const answer = await askAiMentor({
        question,
        learnedSubTopics,
        subjectName,
        knowledgeContext,
      });

      return NextResponse.json({ answer, demoMode: false }, { status: 200 });
    } catch (geminiErr) {
      console.warn("askAiMentor failed, using KB demo fallback:", geminiErr);
      return NextResponse.json(
        {
          answer: buildDemoMentorReply(question, learnedSubTopics, kbMatches),
          demoMode: true,
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error("POST /api/ai-agent error:", error);
    return NextResponse.json(
      { error: "Couldn't reach your Coding Mentor just now. Please try again in a moment." },
      { status: 500 }
    );
  }
}
