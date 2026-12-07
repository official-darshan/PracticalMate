import { GoogleGenAI, Type } from "@google/genai";

export class GeminiConfigError extends Error {
  readonly code = "MISSING_API_KEY";

  constructor(
    message = "GEMINI_API_KEY is not configured. Add it to your .env file to enable AI problem generation and code evaluation."
  ) {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new GeminiConfigError();
  }
  return new GoogleGenAI({ apiKey });
}

const PRIMARY_MODEL = process.env.GEMINI_MODEL?.trim() || "gemini-4-hydrogen";
const FALLBACK_MODELS = [
  PRIMARY_MODEL,
  "gemini-4-argon",
  "gemini-4-neon",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
].filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);

async function callModelWithFallback(
  ai: GoogleGenAI,
  request: Omit<Parameters<GoogleGenAI["models"]["generateContent"]>[0], "model">
) {
  let lastError: unknown = null;
  for (const model of FALLBACK_MODELS) {
    try {
      return await ai.models.generateContent({
        model,
        ...request,
      });
    } catch (err) {
      lastError = err;
      console.warn(`Gemini model "${model}" failed:`, err);
    }
  }
  throw lastError ?? new Error("All Gemini models failed.");
}

export interface GeneratedProblem {
  title: string;
  prompt: string;
  difficulty: "Easy" | "Medium" | "Hard";
  targetSubTopics: string[];
}

export interface EvaluationResult {
  correctnessScore: number;
  efficiencyScore: number;
  readabilityScore: number;
  edgeCaseScore: number;
  totalScore: number;
  revisionNotes: string;
  suggestedSubTopicId: string | null;
  suggestedSummary: string | null;
}

export interface UnlearnedSubTopicOption {
  id: string;
  name: string;
  topicName: string;
  summary?: string | null;
  bestPractices?: string | null;
}

function clampScore(value: number, max = 25): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(max, Math.round(value)));
}

export async function generatePracticeProblem(params: {
  subjectName: string;
  learnedSubTopics: string[];
  difficulty?: "Easy" | "Medium" | "Hard";
  previousTitles?: string[];
  knowledgeContext?: string;
}): Promise<GeneratedProblem> {
  const ai = getGeminiClient();
  const targetList =
    params.learnedSubTopics.length > 0
      ? params.learnedSubTopics.slice(0, 40).join(", ")
      : "basic syntax and variables";

  const avoidClause =
    params.previousTitles && params.previousTitles.length > 0
      ? `Avoid repeating these previous problem titles: ${params.previousTitles.slice(0, 10).join("; ")}.`
      : "";

  const difficultyHint = params.difficulty
    ? `Target difficulty: ${params.difficulty}.`
    : "Choose an appropriate difficulty (Easy, Medium, or Hard) based strictly on the student's learned skills.";

  const kbClause = params.knowledgeContext?.trim()
    ? `Authoritative Python 3.12 Knowledge Base Context (ground your task, rules, and edge cases in these exact concepts):\n${params.knowledgeContext.trim()}`
    : "";

  const response = await callModelWithFallback(ai, {
    contents: [
      `You are a friendly ${params.subjectName} coding mentor creating one daily practical problem (Python 3.12 baseline).`,
      `SKILLS THE STUDENT POSSESSES (ONLY use concepts from this list): ${targetList}.`,
      difficultyHint,
      avoidClause,
      kbClause,
      "STRICT SKILL RULE: Design a problem that can be solved 100% using ONLY the skills in the student's list above. Do NOT require or expect any concept outside their list (for example, do not ask for classes/OOP, file I/O, regex, decorators, or async unless those exact skills are listed above).",
      "For targetSubTopics, pick 1 to 3 exact sub-topic names copied from the student's skill list above that the problem actively exercises.",
      "LANGUAGE & FORMAT RULE: Write the entire prompt in the simplest possible everyday language so even a complete beginner immediately understands (1) what to solve, (2) how to solve it step by step, and (3) what the solution looks like. Highlight important points, key values, and rules using **bold** text. Never write code-style function type signatures or backticks.",
      "SPACING RULE: Put a blank line (\\n\\n) between every section, between Example 1 and Example 2, and put each bullet point on its own new line.",
      "Format the prompt cleanly with these exact sections:\nProblem Statement:\n<2-3 very simple sentences explaining what to solve in plain words, with **important points** in bold>\n\nHow to Solve:\n- <Step 1 in simple words>\n- <Step 2 in simple words>\n- <Step 3 in simple words>\n\nExamples:\nExample 1:\nInput: <simple input>\nOutput: <simple output>\nExplanation: <1 short plain-English sentence>\n\nExample 2:\nInput: <second input, such as an edge case>\nOutput: <second output>\nExplanation: <1 short plain-English sentence>\n\nRules / Constraints:\n- <**Important rule 1** in simple words>\n- <**Important rule 2** in simple words>",
    ]
      .filter(Boolean)
      .join("\n"),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          prompt: { type: Type.STRING },
          difficulty: {
            type: Type.STRING,
            enum: ["Easy", "Medium", "Hard"],
          },
          targetSubTopics: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["title", "prompt", "difficulty", "targetSubTopics"],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty response while generating a problem.");
  }

  const parsed = JSON.parse(rawText) as Partial<GeneratedProblem>;
  const difficulty =
    parsed.difficulty === "Easy" ||
    parsed.difficulty === "Medium" ||
    parsed.difficulty === "Hard"
      ? parsed.difficulty
      : "Medium";

  const learnedLowerMap = new Map(
    params.learnedSubTopics.map((s) => [s.toLowerCase(), s])
  );
  const rawTargets = Array.isArray(parsed.targetSubTopics)
    ? parsed.targetSubTopics.map((item) => String(item).trim())
    : [];
  const validTargets = rawTargets
    .map((t) => {
      const exact = learnedLowerMap.get(t.toLowerCase());
      if (exact) return exact;
      const fuzzy = params.learnedSubTopics.find(
        (ls) =>
          ls.toLowerCase().includes(t.toLowerCase()) ||
          t.toLowerCase().includes(ls.toLowerCase())
      );
      return fuzzy ?? null;
    })
    .filter((v): v is string => Boolean(v));

  return {
    title: parsed.title?.trim() || `${params.subjectName} Daily Challenge`,
    prompt: parsed.prompt?.trim() || "Write a clean solution for the assigned task.",
    difficulty,
    targetSubTopics:
      validTargets.length > 0
        ? Array.from(new Set(validTargets)).slice(0, 3)
        : params.learnedSubTopics.slice(0, 3),
  };
}

export async function evaluateSubmission(params: {
  subjectName: string;
  problemTitle: string;
  problemPrompt: string;
  targetSubTopics: string[];
  code: string;
  fileName: string;
  unlearnedSubTopics: UnlearnedSubTopicOption[];
  knowledgeContext?: string;
}): Promise<EvaluationResult> {
  const ai = getGeminiClient();

  const unlearnedList =
    params.unlearnedSubTopics.length > 0
      ? params.unlearnedSubTopics
          .slice(0, 30)
          .map(
            (s) =>
              `- id: "${s.id}", topic: "${s.topicName}", subTopic: "${s.name}"${s.summary ? ` (${s.summary})` : ""}`
          )
          .join("\n")
      : "None (the student has completed all listed sub-topics).";

  const kbClause = params.knowledgeContext?.trim()
    ? `Curriculum Reference (Python 3.12 Knowledge Base):\n${params.knowledgeContext.trim()}`
    : "";

  const response = await callModelWithFallback(ai, {
    contents: [
      `You are an expert ${params.subjectName} code reviewer evaluating a student's submission.`,
      `Problem Title: ${params.problemTitle}`,
      `Target Concepts: ${params.targetSubTopics.join(", ") || "General"}`,
      kbClause,
      `Problem Prompt:\n${params.problemPrompt}`,
      `Submitted File (${params.fileName}):\n\`\`\`\n${params.code}\n\`\`\``,
      "Score the submission on four metrics, each from 0 to 25:",
      "1. correctnessScore (0-25): Does it solve the problem accurately?",
      "2. efficiencyScore (0-25): Is the time/space complexity and approach appropriate?",
      "3. readabilityScore (0-25): Are naming, structure, and style clean and idiomatic?",
      "4. edgeCaseScore (0-25): Does it handle empty inputs, invalid values, and boundary cases?",
      "Provide concise, constructive revisionNotes in simple, short human language (similar to GeeksforGeeks Last Minute Notes): clearly point out any mistakes, and if there is a cleaner or more efficient Pythonic approach, explain it simply.",
      `Also, if helpful, pick ONE next sub-topic from the student's unlearned list below (return its exact id as suggestedSubTopicId, or null if none fit) and write a 1-2 sentence suggestedSummary in simple human language explaining what it is and why it helps:\n${unlearnedList}`,
    ].join("\n\n"),
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          correctnessScore: { type: Type.INTEGER },
          efficiencyScore: { type: Type.INTEGER },
          readabilityScore: { type: Type.INTEGER },
          edgeCaseScore: { type: Type.INTEGER },
          revisionNotes: { type: Type.STRING },
          suggestedSubTopicId: { type: Type.STRING, nullable: true },
          suggestedSummary: { type: Type.STRING, nullable: true },
        },
        required: [
          "correctnessScore",
          "efficiencyScore",
          "readabilityScore",
          "edgeCaseScore",
          "revisionNotes",
        ],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty response while evaluating the submission.");
  }

  const parsed = JSON.parse(rawText) as {
    correctnessScore?: number;
    efficiencyScore?: number;
    readabilityScore?: number;
    edgeCaseScore?: number;
    revisionNotes?: string;
    suggestedSubTopicId?: string | null;
    suggestedSummary?: string | null;
  };

  const correctnessScore = clampScore(parsed.correctnessScore ?? 0);
  const efficiencyScore = clampScore(parsed.efficiencyScore ?? 0);
  const readabilityScore = clampScore(parsed.readabilityScore ?? 0);
  const edgeCaseScore = clampScore(parsed.edgeCaseScore ?? 0);
  const totalScore =
    correctnessScore + efficiencyScore + readabilityScore + edgeCaseScore;

  const validUnlearnedIds = new Set(params.unlearnedSubTopics.map((s) => s.id));
  const suggestedSubTopicId =
    parsed.suggestedSubTopicId && validUnlearnedIds.has(parsed.suggestedSubTopicId)
      ? parsed.suggestedSubTopicId
      : null;

  return {
    correctnessScore,
    efficiencyScore,
    readabilityScore,
    edgeCaseScore,
    totalScore,
    revisionNotes:
      parsed.revisionNotes?.trim() ||
      "Nice effort! Try reviewing edge cases and variable naming to make your solution even cleaner.",
    suggestedSubTopicId,
    suggestedSummary: suggestedSubTopicId
      ? parsed.suggestedSummary?.trim() || null
      : null,
  };
}

export async function askAiMentor(params: {
  question: string;
  learnedSubTopics: string[];
  subjectName: string;
  knowledgeContext?: string;
}): Promise<string> {
  const ai = getGeminiClient();
  const learnedList =
    params.learnedSubTopics.length > 0
      ? params.learnedSubTopics.slice(0, 20).join(", ")
      : "basic syntax and variables";

  const kbClause = params.knowledgeContext?.trim()
    ? `Authoritative Python 3.12 Knowledge Base Reference:\n${params.knowledgeContext.trim()}`
    : "";

  const response = await callModelWithFallback(ai, {
    contents: [
      `You are PraticalMate's friendly ${params.subjectName} coding mentor (Python 3.12 baseline).`,
      `The student has already learned: ${learnedList}.`,
      kbClause,
      `Student's question: ${params.question}`,
      "Answer clearly in simple, friendly human language grounded in the Knowledge Base reference above. Use short paragraphs, a tiny easy-to-follow Python example if helpful, mention any common pitfall to watch out for, and keep the tone encouraging and practical.",
    ]
      .filter(Boolean)
      .join("\n\n"),
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Gemini returned an empty response for the mentor question.");
  }
  return text;
}
