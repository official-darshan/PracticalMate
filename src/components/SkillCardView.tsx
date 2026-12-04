"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  Flame,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";

interface SkillSubTopic {
  id: string;
  name: string;
  source: "checklist" | "suggested";
  learnedAt: string;
}

interface SkillTopicGroup {
  topicId: string;
  topicName: string;
  topicOrder: number;
  subjectName: string;
  subTopics: SkillSubTopic[];
}

interface SkillCardData {
  user: {
    id: string;
    name: string;
    email: string;
  };
  subject: string;
  verificationId?: string;
  issuedAt?: string;
  stats: {
    totalProblemsSolved: number;
    totalSubmissions: number;
    averageTotalScore: number;
    averageBreakdown: {
      correctness: number;
      efficiency: number;
      readability: number;
      edgeCase: number;
    };
    practiceStreak: number;
    totalMasteredSkills: number;
    checklistCount: number;
    suggestedCount: number;
  };
  topics: SkillTopicGroup[];
  lastUpdated: string;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Today";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function deriveVerificationId(userId: string): string {
  const cleaned = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `PM-${cleaned.slice(-8).padStart(8, "0")}`;
}

export default function SkillCardView() {
  const [data, setData] = useState<SkillCardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSkillCard = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const res = await fetch("/api/skill-card", { cache: "no-store" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Failed to load skill card");
      }

      const json: SkillCardData = await res.json();
      setData(json);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load skill card"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/skill-card", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "Failed to load skill card");
        }
        return (await res.json()) as SkillCardData;
      })
      .then((json) => {
        if (!cancelled) {
          setData(json);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Unable to load skill card"
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      setError(null);
      const res = await fetch("/api/skill-card/pdf", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("Could not generate PDF certificate");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "praticalmate-skill-card.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to download PDF certificate"
      );
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600 dark:text-cyan-400" />
            <span>Loading your live Skill Card...</span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-white/5"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-500/30 dark:bg-rose-500/10 dark:backdrop-blur-xl">
          <p className="text-lg font-semibold text-rose-700 dark:text-rose-200">
            {error}
          </p>
          <button
            type="button"
            onClick={() => loadSkillCard()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-rose-100 px-4 py-2 text-sm font-medium text-rose-800 transition hover:bg-rose-200 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const metrics = [
    {
      label: "Correctness",
      value: data.stats.averageBreakdown.correctness,
      max: 4,
      accent: "from-indigo-500 to-violet-500",
    },
    {
      label: "Efficiency",
      value: data.stats.averageBreakdown.efficiency,
      max: 2,
      accent: "from-violet-500 to-fuchsia-500",
    },
    {
      label: "Readability",
      value: data.stats.averageBreakdown.readability,
      max: 2,
      accent: "from-cyan-400 to-indigo-500",
    },
    {
      label: "Edge Cases",
      value: data.stats.averageBreakdown.edgeCase,
      max: 2,
      accent: "from-emerald-400 to-cyan-400",
    },
  ];

  const verificationId =
    data.verificationId || deriveVerificationId(data.user.id);
  const issuedDate = formatShortDate(data.issuedAt || data.lastUpdated);
  const updatedDate = formatShortDate(data.lastUpdated);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Action Bar */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300">
            <Award className="h-3.5 w-3.5" />
            Live Verified Skill Card
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            PraticalMate Verified Skill Card
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Subject / Course: <span className="font-semibold text-indigo-600 dark:text-cyan-300">{data.subject}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => loadSkillCard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {downloading ? "Generating PDF..." : "Download PDF Certificate"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          {error}
        </div>
      )}

      {/* Certificate Preview Card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/15 dark:bg-slate-950/70 dark:shadow-2xl dark:shadow-indigo-950/50 dark:backdrop-blur-2xl sm:p-8">
        {/* Subtle decorative gradient glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-500/5 blur-3xl dark:bg-indigo-500/20" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-cyan-500/5 blur-3xl dark:bg-cyan-500/15" />

        {/* Certificate Header */}
        <div className="relative flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-white/10 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-indigo-600 uppercase dark:text-cyan-400">
              PraticalMate Verified Skill Card
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
              {data.user.name}
            </h2>
            <p className="mt-0.5 break-words text-sm text-slate-500 dark:text-slate-400">
              {data.user.email}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
              <Code2 className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
              Subject / Course: {data.subject}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
              Last updated {formatTimestamp(data.lastUpdated)}
            </span>
          </div>
        </div>

        {/* 4 Stats Badges */}
        <div className="relative mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Problems Solved</span>
              <Target className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {data.stats.totalProblemsSolved}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {data.stats.totalSubmissions} total{" "}
              {data.stats.totalSubmissions === 1 ? "submission" : "submissions"}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Average Score</span>
              <Award className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {data.stats.averageTotalScore}
              <span className="text-base font-normal text-slate-500 dark:text-slate-400">
                {" "}
                / 10
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              4-part code review
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Practice Streak</span>
              <Flame className="h-4 w-4 text-amber-500 dark:text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {data.stats.practiceStreak}{" "}
              <span className="text-base font-normal text-slate-500 dark:text-slate-400">
                {data.stats.practiceStreak === 1 ? "day" : "days"}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Consecutive active days
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Mastered Skills</span>
              <Sparkles className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {data.stats.totalMasteredSkills}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {data.stats.checklistCount} checklist · {data.stats.suggestedCount}{" "}
              newly learned
            </p>
          </div>
        </div>

        {/* 4-Metric Average Bars */}
        <div className="relative mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-white/5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              4-Metric Average Breakdown
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Weighted 10-point rubric
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => {
              const pct = Math.min(
                100,
                Math.max(0, (metric.value / metric.max) * 100)
              );
              return (
                <div key={metric.label} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {metric.label}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {metric.value} / {metric.max}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${metric.accent} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mastered Topics & Sub-topics */}
        <div className="relative mt-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Topics Mastered &amp; Sub-Topics
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400" />
                Checklist
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                Newly Learned
              </span>
            </div>
          </div>

          {data.topics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-white/15 dark:bg-white/5">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                You haven&apos;t checked off any {data.subject} skills yet.
              </p>
              <Link
                href="/skills"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-500/20 dark:text-indigo-200 dark:hover:bg-indigo-500/30"
              >
                Go to Skill Checklist
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {data.topics.map((topic) => (
                <div
                  key={topic.topicId}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-semibold text-slate-900 dark:text-white">
                      {topic.topicName}
                    </h4>
                    <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-white/10 dark:text-slate-300">
                      {topic.subTopics.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {topic.subTopics.map((sub) => {
                      const isSuggested = sub.source === "suggested";
                      return (
                        <span
                          key={sub.id}
                          className={
                            isSuggested
                              ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200"
                              : "inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-400/25 dark:bg-indigo-500/10 dark:text-indigo-100"
                          }
                        >
                          {isSuggested ? (
                            <Sparkles className="h-3 w-3 text-emerald-600 dark:text-emerald-300" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3 text-indigo-600 dark:text-indigo-300" />
                          )}
                          {sub.name}
                          {isSuggested && (
                            <span className="rounded bg-emerald-200/70 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-800 uppercase dark:bg-emerald-400/20 dark:text-emerald-200">
                              New
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Official PraticalMate Digital Signature Block */}
        <div className="relative mt-8 flex flex-col justify-between gap-6 border-t border-slate-200 pt-6 dark:border-white/10 sm:flex-row sm:items-end">
          <div className="flex items-start gap-4">
            {/* Stylized Signature Mark */}
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 dark:border-indigo-400/30 dark:bg-indigo-500/10">
              <svg
                viewBox="0 0 48 48"
                className="h-7 w-7"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="pm-sig-grad"
                    x1="0"
                    y1="0"
                    x2="48"
                    y2="48"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                <path
                  d="M16 16L8 24L16 32M32 16L40 24L32 32M19 29C22 19 26 19 29 29"
                  stroke="url(#pm-sig-grad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-xl font-bold italic tracking-tight text-slate-900 dark:text-white">
                  PraticalMate
                </span>
                <svg
                  viewBox="0 0 110 14"
                  className="h-3.5 w-24 text-indigo-600 dark:text-cyan-400"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 10C22 3 44 12 68 5C84 1 96 8 108 4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Official PraticalMate Digital Signature
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Verified Practical Coding Credential
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs dark:border-white/10 dark:bg-white/5 sm:items-end">
            <div className="flex items-center gap-2">
              <span className="text-slate-500 dark:text-slate-400">
                Verification ID:
              </span>
              <span className="font-mono font-semibold text-indigo-600 dark:text-cyan-300">
                {verificationId}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Issued {issuedDate} · Updated {updatedDate}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
