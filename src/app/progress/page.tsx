"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Flame,
  History,
  Loader2,
  Lock,
  Target,
  Trophy,
} from "lucide-react";

interface TopicProgress {
  id: string;
  name: string;
  mastered: number;
  total: number;
  percent: number;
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
  topics: TopicProgress[];
  error?: string;
}

export default function CourseProgressPage() {
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ProgressResponse | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadProgress() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/progress", { cache: "no-store" });
        if (res.status === 401) {
          if (!cancelled) setUnauthorized(true);
          return;
        }
        const json = (await res.json()) as ProgressResponse;
        if (!res.ok) {
          throw new Error(json.error || "Failed to load course progress.");
        }
        if (!cancelled) setData(json);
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

          {/* Per-Topic Breakdown */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {data.subjectName} Topic Breakdown
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Progress across every topic in your active subject
                </p>
              </div>
              <Link
                href="/skills"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-cyan-300"
              >
                Update Skills Checklist
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {data.topics.map((topic) => (
                <div
                  key={topic.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-slate-950/50"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {topic.percent === 100 && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      )}
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {topic.name}
                      </span>
                    </div>
                    <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {topic.mastered} / {topic.total} ({topic.percent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 transition-all duration-500"
                      style={{ width: `${topic.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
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
