"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Clock,
  Flame,
  History,
  Loader2,
  Lock,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

interface RecentChallenge {
  id: string;
  dateKey: string;
  title: string;
  difficulty: string;
  latestSubmission: {
    id: string;
    totalScore: number;
    suggestedSubTopicName: string | null;
  } | null;
}

interface ProgressResponse {
  subjectName: string;
  streak: number;
  skillPercent: number;
  masteredCount: number;
  totalSubTopics: number;
  totalPoints: number;
  averageScore: number;
  problemsSolved: number;
  error?: string;
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  Medium:
    "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
  Hard: "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300",
};

export default function CourseProgressPage() {
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [recentChallenges, setRecentChallenges] = useState<RecentChallenge[]>(
    []
  );

  useEffect(() => {
    let cancelled = false;
    async function loadProgress() {
      setLoading(true);
      setError(null);
      try {
        const [progressRes, historyRes] = await Promise.all([
          fetch("/api/progress", { cache: "no-store" }),
          fetch("/api/practice/history", { cache: "no-store" }),
        ]);

        if (progressRes.status === 401) {
          if (!cancelled) setUnauthorized(true);
          return;
        }
        const json = (await progressRes.json()) as ProgressResponse;
        if (!progressRes.ok) {
          throw new Error(json.error || "Failed to load course progress.");
        }

        let scored: RecentChallenge[] = [];
        if (historyRes.ok) {
          const historyJson = (await historyRes.json()) as {
            items?: RecentChallenge[];
          };
          scored = (historyJson.items ?? [])
            .filter((item) => item.latestSubmission !== null)
            .slice(0, 5);
        }

        if (!cancelled) {
          setData(json);
          setRecentChallenges(scored);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load progress."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadProgress();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Course Progress
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track your practice streak, Python skill mastery, and total points.
          </p>
        </div>

        <Link
          href="/history"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
        >
          <History className="h-4 w-4 text-indigo-600 dark:text-cyan-300" />
          View Practice History
        </Link>
      </div>

      {loading ? (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-cyan-400" />
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
            Loading your course progress...
          </p>
        </div>
      ) : unauthorized ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-indigo-300">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
            Sign in to view your progress
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Your streak, Python topic mastery, and total points are saved to
            your account.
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
      ) : data ? (
        <div className="space-y-6">
          {/* Top 3 Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Streak */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Practice Streak
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
                  <Flame className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
                {data.streak}{" "}
                <span className="text-base font-medium text-slate-500 dark:text-slate-400">
                  {data.streak === 1 ? "day" : "days"}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Consecutive days with a submission
              </p>
            </div>

            {/* Skill Mastery % */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {data.subjectName} Mastery
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                  <Target className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-indigo-600 dark:text-cyan-300">
                {data.skillPercent}%
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {data.masteredCount} of {data.totalSubTopics} sub-topics
                mastered
              </p>
            </div>

            {/* Total Points */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Points
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <Trophy className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-emerald-600 dark:text-emerald-300">
                {data.totalPoints}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Avg {data.averageScore} / 10 · {data.problemsSolved}{" "}
                {data.problemsSolved === 1 ? "problem" : "problems"} solved
              </p>
            </div>
          </div>

          {/* Recent Activity & Milestones */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Recent Activity &amp; Milestones
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Your latest scored challenges and learning milestones
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/history"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
                >
                  View Full History →
                </Link>
                <Link
                  href="/skills"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline dark:text-violet-300"
                >
                  View Skill Card →
                </Link>
              </div>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Challenges Solved
                </p>
                <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                  {data.problemsSolved}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Average Score
                </p>
                <p className="mt-0.5 text-lg font-bold text-indigo-600 dark:text-cyan-300">
                  {data.averageScore} / 10
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 sm:col-span-1 dark:border-white/10 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Skills Mastered
                </p>
                <p className="mt-0.5 text-lg font-bold text-emerald-600 dark:text-emerald-300">
                  {data.masteredCount} / {data.totalSubTopics}
                </p>
              </div>
            </div>

            {recentChallenges.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center dark:border-white/10 dark:bg-slate-950/40">
                <Sparkles className="mx-auto h-6 w-6 text-indigo-600 dark:text-cyan-300" />
                <p className="mt-2 text-sm font-medium text-slate-800 dark:text-slate-200">
                  No scored challenges yet
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Submit a solution in Daily Practice to see your scores and
                  milestones here.
                </p>
                <Link
                  href="/practice"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
                >
                  Go to Daily Practice
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentChallenges.map((item) => {
                  const sub = item.latestSubmission!;
                  const difficultyClass =
                    DIFFICULTY_STYLES[item.difficulty] ??
                    "border-slate-300 bg-slate-100 text-slate-700 dark:border-white/20 dark:bg-white/10 dark:text-slate-200";
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-slate-950/50"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Clock className="h-3 w-3" />
                            {item.dateKey}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${difficultyClass}`}
                          >
                            {item.difficulty}
                          </span>
                          {sub.suggestedSubTopicName && (
                            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-200">
                              {sub.suggestedSubTopicName}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 dark:border-cyan-400/25 dark:bg-cyan-500/10">
                        <Award className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {sub.totalScore}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          / 10
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-violet-50 to-cyan-50 p-5 dark:border-indigo-400/25 dark:from-indigo-500/10 dark:via-violet-500/10 dark:to-cyan-500/10">
            <div className="flex items-center gap-3">
              <Award className="h-6 w-6 text-indigo-600 dark:text-cyan-300" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Keep building your streak &amp; Skill Card
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Review your past submissions or tackle today&apos;s challenge.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/history"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-sm hover:bg-slate-50 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
              >
                Practice History
              </Link>
              <Link
                href="/practice"
                className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
              >
                Go to Daily Practice →
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
