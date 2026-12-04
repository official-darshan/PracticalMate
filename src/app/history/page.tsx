"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  History,
  Loader2,
  Lock,
  Sparkles,
  Terminal,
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
  Easy: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
  Medium: "border-amber-400/30 bg-amber-500/15 text-amber-300",
  Hard: "border-rose-400/30 bg-rose-500/15 text-rose-300",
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

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
      </div>

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-white/10 bg-slate-950/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/25">
              <Terminal className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Pratical<span className="text-cyan-300">Mate</span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Practice
            </Link>
            <Link
              href="/skills"
              className="rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Skills
            </Link>
            <Link
              href="/history"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <History className="h-3.5 w-3.5" />
              History
            </Link>
            <Link
              href="/skill-card"
              className="rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
            >
              Skill Card
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Today&apos;s Practice
            </Link>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Practice History
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Review past daily challenges, scores, and revision notes.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-10 backdrop-blur-xl">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
            <p className="mt-3 text-sm text-slate-300">
              Loading your practice history...
            </p>
          </div>
        ) : unauthorized ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-indigo-300">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-white">
              Sign in to view your history
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Your past daily problems, 10-point scores, and revision notes are
              saved to your account.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/login"
                className="rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-200">
            {error}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Problems Generated
                </p>
                <p className="mt-2 text-3xl font-bold text-white">
                  {stats.totalProblems}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Solved
                </p>
                <p className="mt-2 text-3xl font-bold text-cyan-300">
                  {stats.solvedProblems}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                  Average Score
                </p>
                <p className="mt-2 text-3xl font-bold text-violet-300">
                  {stats.averageScore}
                  <span className="text-base font-medium text-slate-400">
                    {" "}
                    / 10
                  </span>
                </p>
              </div>
            </div>

            {/* History List */}
            {items.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-10 text-center backdrop-blur-xl">
                <Sparkles className="mx-auto h-8 w-8 text-cyan-400" />
                <h2 className="mt-4 text-lg font-semibold text-white">
                  No practice problems yet
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Head to today&apos;s workspace to generate and solve your first
                  Python challenge.
                </p>
                <Link
                  href="/"
                  className="mt-5 inline-flex rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white"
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
                    "border-white/20 bg-white/10 text-slate-200";

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl transition hover:border-white/20"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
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
                                className="rounded-md border border-cyan-400/20 bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-200"
                              >
                                {topic}
                              </span>
                            ))}
                          </div>
                          <h3 className="text-lg font-semibold text-white">
                            {item.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-3">
                          {sub ? (
                            <div className="flex items-baseline gap-1 rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1.5">
                              <Award className="mr-1 h-4 w-4 self-center text-cyan-300" />
                              <span className="text-xl font-bold text-white">
                                {sub.totalScore}
                              </span>
                              <span className="text-xs text-slate-400">
                                / 10
                              </span>
                            </div>
                          ) : (
                            <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-400">
                              Not submitted yet
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => toggleExpand(item.id)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 cursor-pointer"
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
                        <div className="mt-5 space-y-4 border-t border-white/10 pt-4">
                          <div className="rounded-xl border border-white/10 bg-slate-950/60 p-4 text-sm whitespace-pre-wrap leading-relaxed text-slate-300">
                            {item.prompt.replace(/`([^`]+)`/g, "$1")}
                          </div>

                          {sub && (
                            <>
                              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3 text-center">
                                  <p className="text-xs text-slate-400">
                                    Correctness
                                  </p>
                                  <p className="mt-1 font-mono text-sm font-bold text-indigo-300">
                                    {sub.correctnessScore} / 4
                                  </p>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3 text-center">
                                  <p className="text-xs text-slate-400">
                                    Efficiency
                                  </p>
                                  <p className="mt-1 font-mono text-sm font-bold text-violet-300">
                                    {sub.efficiencyScore} / 2
                                  </p>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3 text-center">
                                  <p className="text-xs text-slate-400">
                                    Readability
                                  </p>
                                  <p className="mt-1 font-mono text-sm font-bold text-cyan-300">
                                    {sub.readabilityScore} / 2
                                  </p>
                                </div>
                                <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3 text-center">
                                  <p className="text-xs text-slate-400">
                                    Edge Cases
                                  </p>
                                  <p className="mt-1 font-mono text-sm font-bold text-amber-300">
                                    {sub.edgeCaseScore} / 2
                                  </p>
                                </div>
                              </div>

                              <div className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
                                <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-300">
                                  <BookOpen className="h-3.5 w-3.5" />
                                  Revision Notes
                                </div>
                                <div className="space-y-1.5 text-sm text-slate-300">
                                  {sub.revisionNotes
                                    .split(/\r?\n/)
                                    .map((l) => l.trim())
                                    .filter(Boolean)
                                    .map((line, i) => (
                                      <p key={i}>{line.replace(/^[-*]\s*/, "")}</p>
                                    ))}
                                </div>
                              </div>

                              <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4">
                                <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                                  <span className="inline-flex items-center gap-1.5 font-mono">
                                    <Code2 className="h-3.5 w-3.5 text-cyan-300" />
                                    {sub.fileName}
                                  </span>
                                  {sub.suggestedSubTopicName && (
                                    <span className="rounded-full border border-indigo-400/25 bg-indigo-500/15 px-2.5 py-0.5 text-indigo-200">
                                      Suggested: {sub.suggestedSubTopicName}
                                    </span>
                                  )}
                                </div>
                                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-200">
                                  {sub.code}
                                </pre>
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
      </main>
    </div>
  );
}
