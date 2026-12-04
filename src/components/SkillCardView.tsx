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
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
          <div className="flex items-center gap-3 text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
            <span>Loading your live Skill Card...</span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/5"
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
        <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8 text-center backdrop-blur-xl">
          <p className="text-lg font-semibold text-rose-200">{error}</p>
          <button
            type="button"
            onClick={() => loadSkillCard()}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/20"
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Action Bar */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <Award className="h-3.5 w-3.5" />
            Live Verified Skill Card
          </div>
          <h1 className="mt-2 bg-gradient-to-r from-white via-indigo-100 to-cyan-200 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            Your {data.subject} Achievement Card
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => loadSkillCard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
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
        <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      )}

      {/* Certificate Preview Card */}
      <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950/70 p-6 shadow-2xl shadow-indigo-950/50 backdrop-blur-2xl sm:p-8">
        {/* Subtle decorative gradient glows */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />

        {/* Certificate Header */}
        <div className="relative flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-widest text-cyan-400 uppercase">
              PraticalMate Verified Credential
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">
              {data.user.name}
            </h2>
            <p className="mt-0.5 text-sm text-slate-400">{data.user.email}</p>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-semibold text-indigo-200">
              <Code2 className="h-3.5 w-3.5 text-cyan-300" />
              Subject: {data.subject}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              Last updated {formatTimestamp(data.lastUpdated)}
            </span>
          </div>
        </div>

        {/* 4 Stats Badges */}
        <div className="relative mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Problems Solved</span>
              <Target className="h-4 w-4 text-indigo-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {data.stats.totalProblemsSolved}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {data.stats.totalSubmissions} total{" "}
              {data.stats.totalSubmissions === 1 ? "submission" : "submissions"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Average Score</span>
              <Award className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {data.stats.averageTotalScore}
              <span className="text-base font-normal text-slate-400"> / 10</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              4-metric AI evaluation
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Practice Streak</span>
              <Flame className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {data.stats.practiceStreak}{" "}
              <span className="text-base font-normal text-slate-400">
                {data.stats.practiceStreak === 1 ? "day" : "days"}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Consecutive active days
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-400">
              <span>Mastered Skills</span>
              <Sparkles className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {data.stats.totalMasteredSkills}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {data.stats.checklistCount} checklist · {data.stats.suggestedCount}{" "}
              newly learned
            </p>
          </div>
        </div>

        {/* 4-Metric Average Bars */}
        <div className="relative mt-6 rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              4-Metric Average Breakdown
            </h3>
            <span className="text-xs text-slate-400">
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
                    <span className="font-medium text-slate-300">
                      {metric.label}
                    </span>
                    <span className="font-semibold text-white">
                      {metric.value} / {metric.max}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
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
            <h3 className="text-base font-semibold text-white">
              Mastered Topics &amp; Sub-Topics
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
                Checklist
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                Newly Learned
              </span>
            </div>
          </div>

          {data.topics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center">
              <p className="text-sm text-slate-300">
                You haven&apos;t checked off any {data.subject} skills yet.
              </p>
              <Link
                href="/skills"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/30"
              >
                Go to Skill Checklist
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {data.topics.map((topic) => (
                <div
                  key={topic.topicId}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="font-semibold text-white">
                      {topic.topicName}
                    </h4>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-300">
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
                              ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200"
                              : "inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-100"
                          }
                        >
                          {isSuggested ? (
                            <Sparkles className="h-3 w-3 text-emerald-300" />
                          ) : (
                            <CheckCircle2 className="h-3 w-3 text-indigo-300" />
                          )}
                          {sub.name}
                          {isSuggested && (
                            <span className="rounded bg-emerald-400/20 px-1.5 py-0.2 text-[10px] font-semibold text-emerald-200 uppercase">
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
      </div>
    </div>
  );
}
