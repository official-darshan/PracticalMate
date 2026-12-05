"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Code2,
  Loader2,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { t } from "@/lib/i18n";

interface HomeHubProps {
  user: SessionUser;
}

interface SubTopicItem {
  id: string;
  code?: string | null;
  name: string;
  order: number;
  summary?: string | null;
  exampleCode?: string | null;
  commonMistakes?: string | null;
  bestPractices?: string | null;
  difficulty?: string;
  estimatedTime?: string | null;
}

interface TopicItem {
  id: string;
  name: string;
  order: number;
  subTopics: SubTopicItem[];
}

interface SubjectItem {
  id: string;
  slug: string;
  name: string;
  topics: TopicItem[];
}

interface DailyProblemSummary {
  id: string;
  dateKey: string;
  title: string;
  difficulty: string;
  targetSubTopics: string[];
}

interface DailyPayload {
  needsSkills?: boolean;
  problem?: DailyProblemSummary;
  latestSubmission?: {
    totalScore: number;
    suggestedSubTopicId: string | null;
    suggestedSubTopicName: string | null;
    suggestedTopicName: string | null;
    suggestedSummary: string | null;
    alreadyLearned?: boolean;
  } | null;
}

interface NextSkillCardData {
  subTopicId: string;
  code?: string | null;
  subTopicName: string;
  topicName: string;
  summary: string;
  exampleCode?: string | null;
  commonMistakes?: string | null;
  difficulty?: string;
  estimatedTime?: string | null;
}

const STARTER_CHIPS = [
  "Explain list comprehensions with an example",
  "When should I use a dict vs a list?",
  "How do try/except blocks handle errors?",
];

const DIFFICULTY_BADGE: Record<string, string> = {
  Easy: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  Medium:
    "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
  Hard: "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300",
};

const UPCOMING_SUBJECTS = [
  { slug: "java", name: "Java" },
  { slug: "html", name: "HTML" },
];

function buildBiteSizedSummary(topicName: string, subTopicName: string): string {
  const lower = subTopicName.toLowerCase();
  if (lower.includes("comprehension")) {
    return "List comprehensions let you build or filter lists in one readable expression: [x * 2 for x in nums if x > 0].";
  }
  if (lower.includes("dict")) {
    return "Dictionaries store key-value pairs for O(1) lookups. Use .get(key, default) to safely read keys that might be missing.";
  }
  if (lower.includes("set")) {
    return "Sets store unique items with fast membership checks (item in seen) and clean union/intersection operations.";
  }
  if (lower.includes("lambda")) {
    return "A lambda creates a small anonymous function in one line—handy as a key= argument in sorted() or min()/max().";
  }
  if (lower.includes("try") || lower.includes("exception")) {
    return "Wrap risky operations in try/except to catch specific errors gracefully instead of letting your script crash.";
  }
  if (lower.includes("class") || lower.includes("__init__") || lower.includes("dunder")) {
    return "Classes bundle data and behavior together. __init__ initializes new instances, and dunder methods customize how objects behave.";
  }
  return `In ${topicName}, "${subTopicName}" helps you write cleaner, more expressive Python. Practice using it in small functions and edge-case tests.`;
}

export default function HomeHub({ user }: HomeHubProps) {
  // AI Agent state
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiDemoMode, setAiDemoMode] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Daily + Next Skill state
  const [loadingHub, setLoadingHub] = useState(true);
  const [daily, setDaily] = useState<DailyPayload | null>(null);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [checkedSubTopicIds, setCheckedSubTopicIds] = useState<string[]>([]);
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState("python");
  const [learningSkill, setLearningSkill] = useState(false);
  const [learnedJustNow, setLearnedJustNow] = useState(false);
  const [learnError, setLearnError] = useState<string | null>(null);

  const loadHubData = useCallback(async () => {
    try {
      const [dailyRes, skillsRes] = await Promise.all([
        fetch("/api/practice/daily", { cache: "no-store" }),
        fetch("/api/skills", { cache: "no-store" }),
      ]);

      const dailyData = dailyRes.ok
        ? ((await dailyRes.json()) as DailyPayload)
        : null;
      const skillsData = skillsRes.ok
        ? ((await skillsRes.json()) as {
            subjects?: SubjectItem[];
            checkedSubTopicIds?: string[];
          })
        : null;

      setDaily(dailyData);
      if (skillsData?.subjects) {
        setSubjects(skillsData.subjects);
      }
      if (skillsData?.checkedSubTopicIds) {
        setCheckedSubTopicIds(skillsData.checkedSubTopicIds);
      }
    } catch {
      // Fail gracefully with partial UI
    } finally {
      setLoadingHub(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadHubData());

    const handleFocus = () => {
      void loadHubData();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void loadHubData();
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [loadHubData]);

  async function askMentor(promptText: string) {
    const trimmed = promptText.trim();
    if (!trimmed || asking) return;
    setAsking(true);
    setAiError(null);
    setQuestion(trimmed);

    try {
      const res = await fetch("/api/ai-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = (await res.json()) as {
        answer?: string;
        demoMode?: boolean;
        error?: string;
      };
      if (!res.ok || !data.answer) {
        throw new Error(data.error || "Failed to get mentor response.");
      }
      setAiAnswer(data.answer);
      setAiDemoMode(Boolean(data.demoMode));
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Could not reach AI Mentor."
      );
    } finally {
      setAsking(false);
    }
  }

  async function handleMarkLearned() {
    if (!nextSkill || learningSkill || learnedJustNow) return;
    setLearningSkill(true);
    setLearnError(null);

    try {
      const res = await fetch("/api/practice/learn-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subTopicId: nextSkill.subTopicId }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not mark topic as learned.");
      }
      setLearnedJustNow(true);
    } catch (err) {
      setLearnError(
        err instanceof Error ? err.message : "Failed to save skill."
      );
    } finally {
      setLearningSkill(false);
    }
  }

  const problem = daily?.problem;
  const difficultyBadge = problem
    ? DIFFICULTY_BADGE[problem.difficulty] ??
      "border-slate-300 bg-slate-100 text-slate-700 dark:border-white/15 dark:bg-white/10 dark:text-slate-200"
    : "";

  const activeSubject =
    subjects.find((s) => s.slug === selectedSubjectSlug) ?? subjects[0];
  const activeSubjectName = activeSubject?.name ?? "Python";

  let nextSkill: NextSkillCardData | null = null;
  let allMastered = false;

  if (activeSubject) {
    const checkedSet = new Set(checkedSubTopicIds);
    const subjectSubsMap = new Map<
      string,
      { sub: SubTopicItem; topicName: string }
    >();
    for (const topic of activeSubject.topics) {
      for (const st of topic.subTopics) {
        subjectSubsMap.set(st.id, { sub: st, topicName: topic.name });
      }
    }

    const suggestedId = daily?.latestSubmission?.suggestedSubTopicId;
    if (
      suggestedId &&
      daily?.latestSubmission?.suggestedSubTopicName &&
      subjectSubsMap.has(suggestedId) &&
      !checkedSet.has(suggestedId)
    ) {
      const kbMatch = subjectSubsMap.get(suggestedId);
      nextSkill = {
        subTopicId: suggestedId,
        code: kbMatch?.sub.code,
        subTopicName: daily.latestSubmission.suggestedSubTopicName,
        topicName:
          daily.latestSubmission.suggestedTopicName ||
          kbMatch?.topicName ||
          activeSubjectName,
        summary:
          daily.latestSubmission.suggestedSummary ||
          kbMatch?.sub.summary ||
          buildBiteSizedSummary(
            daily.latestSubmission.suggestedTopicName || activeSubjectName,
            daily.latestSubmission.suggestedSubTopicName
          ),
        exampleCode: kbMatch?.sub.exampleCode,
        commonMistakes: kbMatch?.sub.commonMistakes,
        difficulty: kbMatch?.sub.difficulty,
        estimatedTime: kbMatch?.sub.estimatedTime,
      };
    } else {
      for (const topic of activeSubject.topics) {
        for (const sub of topic.subTopics) {
          if (!checkedSet.has(sub.id)) {
            nextSkill = {
              subTopicId: sub.id,
              code: sub.code,
              subTopicName: sub.name,
              topicName: topic.name,
              summary:
                sub.summary || buildBiteSizedSummary(topic.name, sub.name),
              exampleCode: sub.exampleCode,
              commonMistakes: sub.commonMistakes,
              difficulty: sub.difficulty,
              estimatedTime: sub.estimatedTime,
            };
            break;
          }
        }
        if (nextSkill) break;
      }
      allMastered = activeSubject.topics.length > 0 && !nextSkill;
    }
  }

  const upcomingSubjects = UPCOMING_SUBJECTS.filter(
    (u) => !subjects.some((s) => s.slug === u.slug)
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Greeting */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {t(user.language, "homeTitle")},{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 bg-clip-text text-transparent dark:from-indigo-300 dark:via-violet-200 dark:to-cyan-300">
              {user.name}
            </span>
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t(user.language, "homeSubtitle")}
          </p>
        </div>

        <Link
          href="/progress"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-cyan-300" />
          {t(user.language, "navCourseProgress")}
        </Link>
      </div>

      {/* 3-Card Home Hub Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Card 1: Today's Coding Challenge */}
        <section className="min-w-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl sm:p-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300">
                  <Code2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Today&apos;s Coding Challenge
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {problem?.dateKey
                      ? `Challenge for ${problem.dateKey}`
                      : "A practical Python problem picked for you"}
                  </p>
                </div>
              </div>

              {problem && (
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  {daily?.latestSubmission && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Submitted · {daily.latestSubmission.totalScore} / 10
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${difficultyBadge}`}
                  >
                    {problem.difficulty}
                  </span>
                </div>
              )}
            </div>

            {loadingHub ? (
              <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Preparing today&apos;s challenge...
              </div>
            ) : daily?.needsSkills ? (
              <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4 dark:border-indigo-400/30 dark:bg-indigo-500/10">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  Select your Python skills first to unlock today&apos;s problem.
                </p>
                <Link
                  href="/skills"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
                >
                  Go to Skills Checklist →
                </Link>
              </div>
            ) : problem ? (
              <div className="mt-5 space-y-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {problem.title}
                </h3>

                {problem.targetSubTopics.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {problem.targetSubTopics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-0.5 text-xs font-medium text-cyan-700 dark:border-cyan-400/20 dark:bg-cyan-500/10 dark:text-cyan-200"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                )}

                {daily?.latestSubmission && (
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-500/10 dark:text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                    <span>Solution saved &amp; reviewed</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                Open the practice workspace to generate today&apos;s challenge.
              </p>
            )}
          </div>

          <div className="mt-6">
            <Link
              href="/practice"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 sm:w-auto"
            >
              {daily?.latestSubmission
                ? "View Feedback & Solution"
                : "Open & Solve"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Card 2: Something New to Learn */}
        <section className="min-w-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl sm:p-6">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Something New to Learn
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  A quick, bite-sized {activeSubjectName} idea to add to your toolkit
                </p>
              </div>
            </div>

            {/* Subject Selector */}
            <div
              className="mt-4 flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Select learning subject"
            >
              {(subjects.length > 0
                ? subjects
                : [{ id: "python", slug: "python", name: "Python", topics: [] }]
              ).map((subj) => {
                const isSelected =
                  (activeSubject?.slug ?? selectedSubjectSlug) === subj.slug;
                return (
                  <button
                    key={subj.slug}
                    type="button"
                    onClick={() => {
                      setSelectedSubjectSlug(subj.slug);
                      setLearnedJustNow(false);
                      setLearnError(null);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      isSelected
                        ? "border-violet-500 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-500/20 dark:text-violet-200"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300 hover:text-violet-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-violet-400/40"
                    }`}
                  >
                    {subj.name}
                  </button>
                );
              })}
              {upcomingSubjects.map((subj) => (
                <span
                  key={subj.slug}
                  aria-disabled="true"
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-200 bg-slate-50/70 px-3 py-1 text-xs font-medium text-slate-400 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-500"
                >
                  {subj.name}
                  <span className="rounded bg-slate-200/80 px-1.5 py-0.2 text-[10px] font-semibold text-slate-500 dark:bg-white/10 dark:text-slate-400">
                    Soon
                  </span>
                </span>
              ))}
            </div>

            {loadingHub ? (
              <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading your next {activeSubjectName} skill...
              </div>
            ) : allMastered ? (
              <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-400/30 dark:bg-emerald-500/10">
                <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                  All {activeSubjectName} sub-topics mastered!
                </p>
                <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                  You have checked off every topic in the {activeSubjectName} curriculum.
                  View your verified certificate on your Skill Card.
                </p>
              </div>
            ) : nextSkill ? (
              <div className="mt-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                    {nextSkill.topicName}
                  </span>
                  {nextSkill.difficulty && (
                    <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                      {nextSkill.difficulty}
                    </span>
                  )}
                  {nextSkill.estimatedTime && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      · {nextSkill.estimatedTime}
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {nextSkill.code ? `${nextSkill.code} ` : ""}
                  {nextSkill.subTopicName}
                </h3>
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:border-white/10 dark:bg-slate-950/50 dark:text-slate-300">
                  {nextSkill.summary}
                </p>
                {nextSkill.exampleCode && (
                  <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-slate-100 dark:border-white/10 dark:bg-slate-950">
                    {nextSkill.exampleCode}
                  </pre>
                )}
                {nextSkill.commonMistakes && (
                  <p className="text-xs text-rose-700 dark:text-rose-300">
                    <strong>Watch out:</strong> {nextSkill.commonMistakes}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-5 text-sm text-slate-500 dark:text-slate-400">
                Visit your{" "}
                <Link
                  href="/skills"
                  className="font-semibold text-indigo-600 underline dark:text-cyan-300"
                >
                  Skills Checklist
                </Link>{" "}
                to pick your {activeSubjectName} topics.
              </p>
            )}
          </div>

          {nextSkill && !allMastered && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
              {learnError && (
                <p className="text-xs text-rose-600 dark:text-rose-300">
                  {learnError}
                </p>
              )}
              <button
                type="button"
                onClick={handleMarkLearned}
                disabled={learningSkill || learnedJustNow}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  learnedJustNow
                    ? "border border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/20 dark:text-emerald-200 cursor-default"
                    : "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-sm hover:brightness-110 disabled:opacity-60 cursor-pointer"
                }`}
              >
                {learningSkill ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : learnedJustNow ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Added to Your Skills!
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    I&apos;ve Learned This
                  </>
                )}
              </button>

              {learnedJustNow && (
                <button
                  type="button"
                  onClick={() => {
                    setLearnedJustNow(false);
                    loadHubData();
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300 cursor-pointer"
                >
                  Show Next Skill →
                </button>
              )}
            </div>
          )}
        </section>

        {/* Card 3: Coding Mentor */}
        <section className="min-w-0 flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl sm:p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  {t(user.language, "homeAiMentorTitle")}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(user.language, "homeAiMentorDesc")}
                </p>
              </div>
            </div>
            {aiDemoMode && (
              <span className="shrink-0 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
                Quick Offline Guide
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {STARTER_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => askMentor(chip)}
                disabled={asking}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-indigo-400/40 dark:hover:bg-indigo-500/15 dark:hover:text-white cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askMentor(question);
            }}
            className="mt-4 flex gap-2"
          >
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything about Python..."
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-950/60 dark:text-white dark:placeholder-slate-500 dark:focus:border-cyan-400/50"
            />
            <button
              type="submit"
              disabled={asking || !question.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              {asking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>

          {aiError && (
            <p className="mt-3 text-xs text-rose-600 dark:text-rose-300">
              {aiError}
            </p>
          )}

          {aiAnswer && (
            <div className="mt-4 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm whitespace-pre-wrap leading-relaxed text-slate-700 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-200">
              {aiAnswer}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
