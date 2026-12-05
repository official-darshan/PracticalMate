import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { generatePracticeProblem, isGeminiConfigured } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";

interface FallbackTemplate {
  keywords: string[];
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  targetSubTopics: string[];
}

const FALLBACK_PROBLEMS: FallbackTemplate[] = [
  {
    keywords: ["dict", "list", "list comprehensions", "set", "tuple"],
    title: "Website Health Check Summary",
    difficulty: "Medium",
    targetSubTopics: ["dict", "list comprehensions", "set"],
    prompt: `Problem Statement:
Given a list of server check records where each record is a pair of (service name, status) such as ("auth", "OK") or ("auth", "ERR"), write a function summarize_events that builds a health summary for each service. For every service, calculate its total checks, total errors, and error rate (errors divided by total, rounded to 2 decimal places).

Examples:
Example 1:
Input: [("api", "OK"), ("api", "ERR"), ("db", "OK")]
Output: {"api": {"total": 2, "errors": 1, "error_rate": 0.5}, "db": {"total": 1, "errors": 0, "error_rate": 0.0}}
Explanation: "api" ran 2 times with 1 error (1/2 = 0.5), and "db" ran 1 time with 0 errors.

Example 2:
Input: [("", "ERR"), ("login", "OK")]
Output: {"login": {"total": 1, "errors": 0, "error_rate": 0.0}}
Explanation: Blank or space-only service names are ignored, so only "login" is included.

Rules / Constraints:
- Skip any record where the service name is empty or contains only spaces.
- Return an empty dictionary if the input list is empty.`,
  },
  {
    keywords: ["str", "slicing", "string methods", "f-strings"],
    title: "Blog Title & Web Link Cleaner",
    difficulty: "Easy",
    targetSubTopics: ["string methods", "slicing", "f-strings"],
    prompt: `Problem Statement:
Given a messy article title string and an optional maximum link length (default 30), write a function format_article_meta that returns a dictionary with two keys: "clean_title" (extra spaces removed and formatted in Title Case) and "slug" (a lowercase web link using hyphens instead of spaces, with punctuation removed).

Examples:
Example 1:
Input: "  python   3.12:  what's NEW!  "
Output: {"clean_title": "Python 3.12: What's New!", "slug": "python-312-whats-new"}
Explanation: Extra spaces are collapsed for clean_title, while punctuation is removed and spaces become hyphens for slug.

Example 2:
Input: "   !!!   "
Output: {"clean_title": "Untitled", "slug": "untitled"}
Explanation: Because no letters or numbers remain after cleaning, it safely falls back to "Untitled" and "untitled".

Rules / Constraints:
- Keep only letters, numbers, and hyphens in the slug.
- Cut the slug to at most max_slug_len characters without leaving a hyphen at the end.`,
  },
  {
    keywords: ["def & return", "default & keyword args", "*args/**kwargs", "lambda", "scope"],
    title: "Student Leaderboard Filter",
    difficulty: "Medium",
    targetSubTopics: ["def & return", "*args/**kwargs", "lambda"],
    prompt: `Problem Statement:
Given a list of student dictionaries, any number of rule functions, and optional sorting choices (sort_by and reverse), write a function apply_filters that returns a new list containing only the students who pass every rule.

Examples:
Example 1:
Input: students = [{"name": "Asha", "score": 8}, {"name": "Ben", "score": 5}], rule = score >= 6, sort_by = "score"
Output: [{"name": "Asha", "score": 8}]
Explanation: Only Asha has a score of 6 or higher, so Ben is filtered out.

Example 2:
Input: students = [{"name": "Asha", "score": 8}, {"name": "Cara", "score": 9}], no extra rules, sort_by = "score", reverse = True
Output: [{"name": "Cara", "score": 9}, {"name": "Asha", "score": 8}]
Explanation: With no filter rules, all students stay and are sorted from highest score to lowest.

Rules / Constraints:
- Do not modify the original list passed into the function.
- Handle missing sort keys safely without crashing.`,
  },
  {
    keywords: ["try/except/finally", "custom exceptions", "file I/O", "with statement"],
    title: "Friendly Settings File Reader",
    difficulty: "Medium",
    targetSubTopics: ["try/except/finally", "string methods", "dict"],
    prompt: `Problem Statement:
Given a list of configuration lines formatted like "KEY=VALUE", write a function parse_config_lines that extracts all valid settings into a dictionary and collects helpful warning messages for any invalid lines instead of crashing.

Examples:
Example 1:
Input: ["# server", "PORT=8080", "BAD_LINE", "HOST=localhost"]
Output: ({"PORT": 8080, "HOST": "localhost"}, ["Line 3: missing '=' delimiter"])
Explanation: Comments starting with # are skipped, "8080" is converted to an integer, and "BAD_LINE" is recorded as a warning.

Example 2:
Input: ["", "DEBUG=true", "=missing_key"]
Output: ({"DEBUG": "true"}, ["Line 3: empty key"])
Explanation: Blank lines are ignored, "true" stays as text, and the missing key produces a warning.

Rules / Constraints:
- Ignore empty lines and lines starting with "#".
- Convert whole-number values (like "8080" or "-5") to integers; keep all other values as trimmed strings.`,
  },
  {
    keywords: ["classes & objects", "__init__", "inheritance", "dunder methods"],
    title: "API Ticket Dispenser (Rate Limiter)",
    difficulty: "Hard",
    targetSubTopics: ["classes & objects", "__init__", "dunder methods"],
    prompt: `Problem Statement:
Build a TokenBucket class that acts like a ticket dispenser for limiting how many requests a user can make. When created with a capacity and refill_rate, it starts full and lets callers consume tokens or refill them over time.

Examples:
Example 1:
Input: bucket = TokenBucket(5, 1.0), then bucket.consume(3)
Output: True (2 tokens left)
Explanation: The bucket starts with 5 tokens; consuming 3 leaves 2 tokens and succeeds.

Example 2:
Input: bucket.consume(4), then bucket.refill(3.0)
Output: consume returns False; refill returns 5.0
Explanation: 2 tokens is not enough for 4, so consume returns False without changing the count. Refilling for 3 seconds adds 3.0 tokens back up to the cap of 5.

Rules / Constraints:
- Raise ValueError if capacity <= 0, refill_rate <= 0, or consume amount <= 0.
- Never let refill exceed the maximum capacity, and implement __repr__ to show capacity and current tokens.`,
  },
  {
    keywords: ["if/elif/else", "for loops", "while loops", "break/continue", "int", "float", "bool", "None"],
    title: "Daily Temperature Streak Tracker",
    difficulty: "Easy",
    targetSubTopics: ["for loops", "if/elif/else", "int"],
    prompt: `Problem Statement:
Given a list of daily numbers (such as temperatures or scores), write a function longest_rising_streak that finds the longest continuous stretch where each day's number is strictly greater than the previous day's, and counts how many times the number dropped.

Examples:
Example 1:
Input: [10, 12, 15, 14, 18, 20, 25]
Output: {"longest_streak": 4, "drops": 1}
Explanation: 14 -> 18 -> 20 -> 25 is a 4-day rising streak, and 15 -> 14 is the only drop.

Example 2:
Input: [20, 20, 18]
Output: {"longest_streak": 1, "drops": 1}
Explanation: Equal numbers (20 -> 20) do not count as rising, and 20 -> 18 is 1 drop.

Rules / Constraints:
- Return {"longest_streak": 0, "drops": 0} if the list is empty.
- If the list has 1 number, longest_streak is 1 and drops is 0.`,
  },
];

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildKnowledgeContext(
  skills: Array<{
    source: string;
    subTopic: {
      code: string | null;
      name: string;
      summary: string | null;
      bestPractices: string | null;
      commonMistakes: string | null;
      difficulty: string;
      topic: { name: string };
    };
  }>
): string {
  const sorted = [...skills].sort((a, b) => {
    if (a.source === "suggested" && b.source !== "suggested") return -1;
    if (a.source !== "suggested" && b.source === "suggested") return 1;
    return 0;
  });

  return sorted
    .slice(0, 6)
    .map((s) => {
      const st = s.subTopic;
      const parts = [
        `[${st.code ?? ""} ${st.name}] (${st.topic.name} · ${st.difficulty})`,
        st.summary ? `Summary: ${st.summary}` : null,
        st.bestPractices ? `Best Practice: ${st.bestPractices}` : null,
        st.commonMistakes ? `Watch Out: ${st.commonMistakes}` : null,
      ].filter(Boolean);
      return parts.join("\n");
    })
    .join("\n\n");
}

function buildFallbackProblem(
  learnedSubTopics: string[],
  previousTitles: string[]
) {
  const learnedLower = learnedSubTopics.map((s) => s.toLowerCase());
  const usedTitles = new Set(previousTitles);

  const hasKeyword = (kw: string) =>
    learnedLower.some((s) => s.includes(kw.toLowerCase()));

  const scored = FALLBACK_PROBLEMS.map((tpl) => {
    const overlap = tpl.keywords.filter((k) => hasKeyword(k)).length;
    const isRepeat = usedTitles.has(tpl.title) ? -100 : 0;
    return { tpl, score: overlap + isRepeat };
  }).sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (!best || best.score <= 0) {
    const activeSkills =
      learnedSubTopics.length > 0
        ? learnedSubTopics.slice(0, 3)
        : ["Built-in Data Types", "if, elif, else Statements"];
    return {
      title: "Personal Input Inspector",
      difficulty: "Easy" as const,
      targetSubTopics: activeSkills,
      prompt: `Problem Statement:
Imagine you are building a small helper that checks a single user value stored in a variable and decides how to process it using only the concepts you have practiced (${activeSkills.join(", ")}). Write a short Python script or function that inspects the value, converts or handles it safely based on its type, and prints a clear friendly result.

Examples:
Example 1:
Input: "42"
Output: Whole number detected: 42
Explanation: Text that looks like a number is safely converted and described clearly.

Example 2:
Input: None
Output: No value provided yet
Explanation: Empty or None values are caught cleanly using conditional checks.

Rules / Constraints:
- Use only the Python concepts in your active skill list (${activeSkills.join(", ")}).
- Test at least two different types of input values.`,
    };
  }

  const chosen = best.tpl;
  const matchedTargets = chosen.targetSubTopics.filter((t) => hasKeyword(t));

  return {
    title: chosen.title,
    prompt: chosen.prompt,
    difficulty: chosen.difficulty,
    targetSubTopics:
      matchedTargets.length > 0
        ? matchedTargets
        : learnedSubTopics.slice(0, 3),
  };
}

function serializeProblem(problem: {
  id: string;
  dateKey: string;
  title: string;
  prompt: string;
  difficulty: string;
  targetSubTopicsJson: string;
  createdAt: Date;
}) {
  let targetSubTopics: string[] = [];
  try {
    const parsed = JSON.parse(problem.targetSubTopicsJson);
    if (Array.isArray(parsed)) {
      targetSubTopics = parsed.map(String);
    }
  } catch {
    targetSubTopics = [];
  }

  return {
    id: problem.id,
    dateKey: problem.dateKey,
    title: problem.title,
    prompt: problem.prompt,
    difficulty: problem.difficulty,
    targetSubTopics,
    createdAt: problem.createdAt.toISOString(),
  };
}

function serializeLatestSubmission(
  latest: {
    id: string;
    problemId: string;
    code: string;
    fileName: string | null;
    totalScore: number;
    correctnessScore: number;
    efficiencyScore: number;
    readabilityScore: number;
    edgeCaseScore: number;
    revisionNotes: string;
    suggestedSubTopicId: string | null;
    suggestedSummary: string | null;
    createdAt: Date;
    suggestedSubTopic: {
      name: string;
      exampleCode: string | null;
      commonMistakes: string | null;
      bestPractices: string | null;
      difficulty: string;
      topic: { name: string };
    } | null;
  } | null,
  learnedIdSet: Set<string>
) {
  if (!latest) return null;
  return {
    id: latest.id,
    problemId: latest.problemId,
    code: latest.code,
    fileName: latest.fileName,
    totalScore: latest.totalScore,
    correctnessScore: latest.correctnessScore,
    efficiencyScore: latest.efficiencyScore,
    readabilityScore: latest.readabilityScore,
    edgeCaseScore: latest.edgeCaseScore,
    revisionNotes: latest.revisionNotes,
    suggestedSubTopicId: latest.suggestedSubTopicId,
    suggestedSubTopicName: latest.suggestedSubTopic?.name ?? null,
    suggestedTopicName: latest.suggestedSubTopic?.topic.name ?? null,
    suggestedSummary: latest.suggestedSummary,
    suggestedExampleCode: latest.suggestedSubTopic?.exampleCode ?? null,
    suggestedCommonMistakes: latest.suggestedSubTopic?.commonMistakes ?? null,
    suggestedBestPractices: latest.suggestedSubTopic?.bestPractices ?? null,
    suggestedDifficulty: latest.suggestedSubTopic?.difficulty ?? null,
    alreadyLearned: latest.suggestedSubTopicId
      ? learnedIdSet.has(latest.suggestedSubTopicId)
      : false,
    createdAt: latest.createdAt.toISOString(),
  };
}

async function createDailyProblem(
  userId: string,
  subjectId: string,
  subjectName: string,
  dateKey: string,
  learnedSubTopics: string[],
  knowledgeContext: string
) {
  const previous = await prisma.practiceProblem.findMany({
    where: { userId, subjectId },
    orderBy: { createdAt: "desc" },
    take: 15,
    select: { title: true },
  });
  const previousTitles = previous.map((p) => p.title);

  let generated: {
    title: string;
    prompt: string;
    difficulty: string;
    targetSubTopics: string[];
  };
  let isDemoMode = false;

  if (isGeminiConfigured()) {
    try {
      generated = await generatePracticeProblem({
        subjectName,
        learnedSubTopics,
        previousTitles,
        knowledgeContext,
      });
    } catch (geminiError) {
      console.error("Gemini problem generation failed, falling back:", geminiError);
      generated = buildFallbackProblem(learnedSubTopics, previousTitles);
      isDemoMode = true;
    }
  } else {
    generated = buildFallbackProblem(learnedSubTopics, previousTitles);
    isDemoMode = true;
  }

  const created = await prisma.practiceProblem.create({
    data: {
      userId,
      subjectId,
      dateKey,
      title: generated.title,
      prompt: generated.prompt,
      difficulty: generated.difficulty,
      targetSubTopicsJson: JSON.stringify(generated.targetSubTopics),
    },
  });

  return { problem: created, isDemoMode };
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const python = await prisma.subject.findUnique({
      where: { slug: "python" },
    });
    if (!python) {
      return NextResponse.json(
        { error: "Python subject not seeded yet." },
        { status: 404 }
      );
    }

    const userSkills = await prisma.userSkill.findMany({
      where: {
        userId: user.id,
        subTopic: { topic: { subjectId: python.id } },
      },
      include: {
        subTopic: { include: { topic: true } },
      },
    });

    if (userSkills.length === 0) {
      return NextResponse.json({ needsSkills: true });
    }

    const dateKey = getTodayDateKey();
    const existingProblem = await prisma.practiceProblem.findFirst({
      where: {
        userId: user.id,
        subjectId: python.id,
        dateKey,
      },
      orderBy: { createdAt: "desc" },
      include: {
        submissions: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            suggestedSubTopic: {
              include: { topic: true },
            },
          },
        },
      },
    });

    const learnedNames = userSkills.map((s) => s.subTopic.name);
    const learnedLowerSet = new Set(learnedNames.map((n) => n.toLowerCase()));
    const fallbackTitleSet = new Set(FALLBACK_PROBLEMS.map((f) => f.title));
    const legacyFallbackTitles = new Set([
      "Smart Slug & Title Formatter",
      "Log Frequency & Anomaly Aggregator",
      "Configurable Pipeline Filter",
      "Safe Config Line Parser",
      "Rate-Limited Token Bucket",
      "Streak & Plateau Analyzer",
    ]);

    let existingProblemHasStaleTargets = false;
    if (existingProblem) {
      let existingTargets: string[] = [];
      try {
        const parsed = JSON.parse(existingProblem.targetSubTopicsJson);
        if (Array.isArray(parsed)) existingTargets = parsed.map(String);
      } catch {
        existingTargets = [];
      }
      const noOverlapWithUserSkills =
        existingTargets.length === 0 ||
        !existingTargets.some((t) => learnedLowerSet.has(t.toLowerCase()));
      const isOldFallbackWhileGeminiReady =
        isGeminiConfigured() &&
        (fallbackTitleSet.has(existingProblem.title) ||
          legacyFallbackTitles.has(existingProblem.title));

      if (
        existingProblem.submissions.length === 0 &&
        (noOverlapWithUserSkills || isOldFallbackWhileGeminiReady)
      ) {
        existingProblemHasStaleTargets = true;
      }
    }

    if (existingProblem && !existingProblemHasStaleTargets) {
      const latest = existingProblem.submissions[0] ?? null;
      const learnedIdSet = new Set(userSkills.map((s) => s.subTopicId));

      return NextResponse.json({
        needsSkills: false,
        isDemoMode: !isGeminiConfigured(),
        learnedCount: userSkills.length,
        problem: serializeProblem(existingProblem),
        latestSubmission: serializeLatestSubmission(latest, learnedIdSet),
      });
    }

    if (existingProblemHasStaleTargets && existingProblem) {
      await prisma.practiceProblem.delete({ where: { id: existingProblem.id } });
    }

    const knowledgeContext = buildKnowledgeContext(userSkills);
    const { problem, isDemoMode } = await createDailyProblem(
      user.id,
      python.id,
      python.name,
      dateKey,
      learnedNames,
      knowledgeContext
    );

    return NextResponse.json({
      needsSkills: false,
      isDemoMode,
      learnedCount: userSkills.length,
      problem: serializeProblem(problem),
      latestSubmission: null,
    });
  } catch (error) {
    console.error("GET /api/practice/daily error:", error);
    return NextResponse.json(
      { error: "Failed to load daily practice problem." },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const python = await prisma.subject.findUnique({
      where: { slug: "python" },
    });
    if (!python) {
      return NextResponse.json(
        { error: "Python subject not seeded yet." },
        { status: 404 }
      );
    }

    const userSkills = await prisma.userSkill.findMany({
      where: {
        userId: user.id,
        subTopic: { topic: { subjectId: python.id } },
      },
      include: {
        subTopic: { include: { topic: true } },
      },
    });

    if (userSkills.length === 0) {
      return NextResponse.json(
        {
          needsSkills: true,
          error: "Please select at least one Python skill first.",
        },
        { status: 400 }
      );
    }

    const dateKey = getTodayDateKey();
    const existingProblem = await prisma.practiceProblem.findFirst({
      where: {
        userId: user.id,
        subjectId: python.id,
        dateKey,
      },
      orderBy: { createdAt: "desc" },
      include: {
        submissions: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            suggestedSubTopic: {
              include: { topic: true },
            },
          },
        },
      },
    });

    if (existingProblem) {
      const latest = existingProblem.submissions[0] ?? null;
      const learnedIdSet = new Set(userSkills.map((s) => s.subTopicId));

      return NextResponse.json({
        needsSkills: false,
        alreadyGeneratedToday: true,
        isDemoMode: !isGeminiConfigured(),
        learnedCount: userSkills.length,
        problem: serializeProblem(existingProblem),
        latestSubmission: serializeLatestSubmission(latest, learnedIdSet),
      });
    }

    const learnedNames = userSkills.map((s) => s.subTopic.name);
    const knowledgeContext = buildKnowledgeContext(userSkills);
    const { problem, isDemoMode } = await createDailyProblem(
      user.id,
      python.id,
      python.name,
      dateKey,
      learnedNames,
      knowledgeContext
    );

    return NextResponse.json({
      needsSkills: false,
      isDemoMode,
      learnedCount: userSkills.length,
      problem: serializeProblem(problem),
      latestSubmission: null,
    });
  } catch (error) {
    console.error("POST /api/practice/daily error:", error);
    return NextResponse.json(
      { error: "Failed to generate a new practice problem." },
      { status: 500 }
    );
  }
}
