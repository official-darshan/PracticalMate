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

const DEFAULT_MODEL = "gemini-2.5-flash";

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
}): Promise<GeneratedProblem> {
  const ai = getGeminiClient();
  const targetList =
    params.learnedSubTopics.length > 0
      ? params.learnedSubTopics.join(", ")
      : "basic syntax and variables";

  const avoidClause =
    params.previousTitles && params.previousTitles.length > 0
      ? `Avoid repeating these previous problem titles: ${params.previousTitles.slice(0, 10).join("; ")}.`
      : "";

  const difficultyHint = params.difficulty
    ? `Target difficulty: ${params.difficulty}.`
    : "Choose an appropriate difficulty (Easy, Medium, or Hard) based on the concepts.";

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: [
      `You are a coding mentor creating a focused daily practical coding problem for ${params.subjectName}.`,
      `The student has learned these concepts: ${targetList}.`,
      difficultyHint,
      avoidClause,
      "Create one self-contained, practical coding problem that exercises 1 to 3 of the student's learned concepts.",
      "Follow the GeeksforGeeks Python Tutorial practice-problem style, written in simple, friendly human language so any learner can understand it immediately.",
      "Avoid dense type-annotation signatures, raw markdown backticks, and unnecessary jargon.",
      "Format the prompt cleanly with these plain-text sections:\nProblem Statement:\n<2-3 simple sentences in everyday human language describing what is given and what the program should do>\n\nExamples:\nExample 1:\nInput: <simple input>\nOutput: <simple output>\nExplanation: <1 short plain-English sentence explaining why>\n\nExample 2:\nInput: <second input, such as an edge case>\nOutput: <second output>\nExplanation: <1 short plain-English sentence explaining why>\n\nRules / Constraints:\n- <simple rule 1>\n- <simple rule 2>",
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

  return {
    title: parsed.title?.trim() || `${params.subjectName} Daily Challenge`,
    prompt: parsed.prompt?.trim() || "Write a clean solution for the assigned task.",
    difficulty,
    targetSubTopics: Array.isArray(parsed.targetSubTopics)
      ? parsed.targetSubTopics.map((item) => String(item))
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
}): Promise<EvaluationResult> {
  const ai = getGeminiClient();

  const unlearnedList =
    params.unlearnedSubTopics.length > 0
      ? params.unlearnedSubTopics
          .map((s) => `- id: "${s.id}", topic: "${s.topicName}", subTopic: "${s.name}"`)
          .join("\n")
      : "None (the student has completed all listed sub-topics).";

  const response = await ai.models.generateContent({
    model: DEFAULT_MODEL,
    contents: [
      `You are an expert ${params.subjectName} code reviewer evaluating a student's submission.`,
      `Problem Title: ${params.problemTitle}`,
      `Target Concepts: ${params.targetSubTopics.join(", ") || "General"}`,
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
      parsed.revisionNotes?.trim() || "No revision notes were generated.",
    suggestedSubTopicId,
    suggestedSummary: suggestedSubTopicId
      ? parsed.suggestedSummary?.trim() || null
      : null,
  };
}
