"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  Download,
  Loader2,
  Lock,
  Sparkles,
} from "lucide-react";

interface HistorySubmission {
  id: string;
  fileName: string;
  code: string;
  totalScore: number;
  correctnessScore: number;
  efficiencyScore: number;
  readabilityScore: number;
  edgeCaseScore: number;
  revisionNotes: string;
  suggestedSubTopicId: string | null;
  suggestedSubTopicName: string | null;
  suggestedTopicName: string | null;
  suggestedSummary: string | null;
  alreadyLearned: boolean;
  createdAt: string;
}

interface HistoryItem {
  id: string;
  dateKey: string;
  title: string;
  prompt: string;
  difficulty: string;
  subjectName: string;
  targetSubTopics: string[];
  createdAt: string;
  submissionCount: number;
  latestSubmission: HistorySubmission | null;
}

interface HistoryResponse {
  items: HistoryItem[];
  stats: {
    totalProblems: number;
    solvedProblems: number;
    averageScore: number;
  };
  error?: string;
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  Medium:
    "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
  Hard: "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300",
};

export default function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [stats, setStats] = useState({
    totalProblems: 0,
    solvedProblems: 0,
    averageScore: 0,
  });
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [codeVisibleIds, setCodeVisibleIds] = useState<Record<string, boolean>>(
    {}
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/practice/history", { cache: "no-store" });
        if (res.status === 401) {
          setUnauthorized(true);
          return;
        }
        const data = (await res.json()) as HistoryResponse;
        if (!res.ok) {
          throw new Error(data.error || "Failed to load practice history.");
        }
        setItems(data.items ?? []);
        setStats(
          data.stats ?? {
            totalProblems: 0,
            solvedProblems: 0,
            averageScore: 0,
          }
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load history."
        );
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleCodeVisible(id: string) {
    setCodeVisibleIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleCopyCode(id: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable in some contexts
    }
  }

  function handleDownloadCode(fileName: string, code: string) {
    const safeName = fileName?.trim()
      ? fileName.endsWith(".py")
        ? fileName
        : `${fileName}.py`
      : "solution.py";
    const blob = new Blob([code], { type: "text/x-python;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = safeName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/progress"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Course Progress
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Practice History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review past daily challenges, scores, and revision notes.
          </p>
        </div>

        <Link
          href="/practice"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
        >
          Go to Daily Practice →
        </Link>
      </div>

      {loading ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-cyan-400" />
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Loading your practice history...
          </p>
        </div>
      ) : unauthorized ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-indigo-300">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Sign in to view your history
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Your past daily problems, 10-point scores, and revision notes are
            saved to your account.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-300 bg-rose-50 p-6 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Problems Generated
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {stats.totalProblems}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Solved
              </p>
              <p className="mt-2 text-3xl font-bold text-indigo-600 dark:text-cyan-300">
                {stats.solvedProblems}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Average Score
              </p>
              <p className="mt-2 text-3xl font-bold text-violet-600 dark:text-violet-300">
                {stats.averageScore}
                <span className="text-base font-medium text-slate-500 dark:text-slate-400">
                  {" "}
                  / 10
                </span>
              </p>
            </div>
          </div>

          {/* History List */}
          {items.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
              <Sparkles className="mx-auto h-8 w-8 text-indigo-600 dark:text-cyan-400" />
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                No practice problems yet
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Head to today&apos;s workspace to generate and solve your first
                Python challenge.
              </p>
              <Link
                href="/practice"
                className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Start Practicing
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => {
                const sub = item.latestSubmission;
                const isExpanded = Boolean(expandedIds[item.id]);
                const difficultyClass =
                  DIFFICULTY_STYLES[item.difficulty] ??
                  "border-slate-300 bg-slate-100 text-slate-700 dark:border-white/20 dark:bg-white/10 dark:text-slate-200";

                return (
                  <div
                    key={item.id}
                    className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl dark:hover:border-white/20"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Clock className="h-3.5 w-3.5" />
                            {item.dateKey}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${difficultyClass}`}
                          >
                            {item.difficulty}
                          </span>
                          {item.targetSubTopics.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-md border border-cyan-200 bg-cyan-50 px-2 py-0.5 text-xs text-cyan-700 dark:border-cyan-400/20 dark:bg-cyan-500/10 dark:text-cyan-200"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        {sub ? (
                          <div className="flex items-baseline gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 dark:border-cyan-400/25 dark:bg-cyan-500/10">
                            <Award className="mr-1 h-4 w-4 self-center text-indigo-600 dark:text-cyan-300" />
                            <span className="text-xl font-bold text-slate-900 dark:text-white">
                              {sub.totalScore}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              / 10
                            </span>
                          </div>
                        ) : (
                          <span className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                            Not submitted yet
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleExpand(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              Hide Details
                              <ChevronUp className="h-4 w-4" />
                            </>
                          ) : (
                            <>
                              Revision Notes
                              <ChevronDown className="h-4 w-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-5 space-y-4 border-t border-slate-200 pt-4 dark:border-white/10">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm whitespace-pre-wrap leading-relaxed text-slate-700 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-300">
                          {item.prompt.replace(/`([^`]+)`/g, "$1")}
                        </div>

                        {sub && (
                          <>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-white/10 dark:bg-slate-950/50">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  Correctness
                                </p>
                                <p className="mt-1 font-mono text-sm font-bold text-indigo-600 dark:text-indigo-300">
                                  {sub.correctnessScore} / 4
                                </p>
                              </div>
                              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-white/10 dark:bg-slate-950/50">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  Efficiency
                                </p>
                                <p className="mt-1 font-mono text-sm font-bold text-violet-600 dark:text-violet-300">
                                  {sub.efficiencyScore} / 2
                                </p>
                              </div>
                              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-white/10 dark:bg-slate-950/50">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  Readability
                                </p>
                                <p className="mt-1 font-mono text-sm font-bold text-cyan-600 dark:text-cyan-300">
                                  {sub.readabilityScore} / 2
                                </p>
                              </div>
                              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-white/10 dark:bg-slate-950/50">
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  Edge Cases
                                </p>
                                <p className="mt-1 font-mono text-sm font-bold text-amber-600 dark:text-amber-300">
                                  {sub.edgeCaseScore} / 2
                                </p>
                              </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/50">
                              <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                                <BookOpen className="h-3.5 w-3.5" />
                                Revision Notes
                              </div>
                              <div className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                                {sub.revisionNotes
                                  .split(/\r?\n/)
                                  .map((l) => l.trim())
                                  .filter(Boolean)
                                  .map((line, i) => (
                                    <p key={i}>{line.replace(/^[-*]\s*/, "")}</p>
                                  ))}
                              </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/70">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="inline-flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-200">
                                    <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
                                    {sub.fileName}
                                  </span>
                                  {sub.suggestedSubTopicName && (
                                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-200">
                                      Suggested: {sub.suggestedSubTopicName}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => toggleCodeVisible(item.id)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
                                  >
                                    <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
                                    {codeVisibleIds[item.id]
                                      ? "Hide Submitted Code"
                                      : "View Submitted Code"}
                                    {codeVisibleIds[item.id] ? (
                                      <ChevronUp className="h-3.5 w-3.5" />
                                    ) : (
                                      <ChevronDown className="h-3.5 w-3.5" />
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyCode(item.id, sub.code)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15"
                                  >
                                    {copiedId === item.id ? (
                                      <>
                                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                        Copied
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="h-3.5 w-3.5" />
                                        Copy
                                      </>
                                    )}
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDownloadCode(sub.fileName, sub.code)
                                    }
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-200 dark:hover:bg-cyan-500/25"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                    Download .py
                                  </button>
                                </div>
                              </div>

                              {codeVisibleIds[item.id] && (
                                <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-200">
                                  {sub.code}
                                </pre>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
