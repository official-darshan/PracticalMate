"use client";

import { useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Sparkles,
} from "lucide-react";

export interface SubmissionEvaluation {
  id: string;
  problemId: string;
  code: string;
  fileName: string;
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
  suggestedExampleCode?: string | null;
  suggestedCommonMistakes?: string | null;
  suggestedBestPractices?: string | null;
  suggestedDifficulty?: string | null;
  alreadyLearned?: boolean;
  createdAt: string;
}

interface EvaluationPanelProps {
  submission: SubmissionEvaluation;
  isDemoMode?: boolean;
  onTopicLearned?: (subTopicId: string) => void;
}

interface MetricBar {
  label: string;
  score: number;
  max: number;
  gradient: string;
}

export default function EvaluationPanel({
  submission,
  isDemoMode = false,
  onTopicLearned,
}: EvaluationPanelProps) {
  const [learning, setLearning] = useState(false);
  const [learned, setLearned] = useState(Boolean(submission.alreadyLearned));
  const [learnError, setLearnError] = useState<string | null>(null);

  const metrics: MetricBar[] = [
    {
      label: "Correctness",
      score: submission.correctnessScore,
      max: 4,
      gradient: "from-indigo-400 to-cyan-400",
    },
    {
      label: "Efficiency",
      score: submission.efficiencyScore,
      max: 2,
      gradient: "from-violet-400 to-fuchsia-400",
    },
    {
      label: "Readability",
      score: submission.readabilityScore,
      max: 2,
      gradient: "from-cyan-400 to-emerald-400",
    },
    {
      label: "Edge Cases",
      score: submission.edgeCaseScore,
      max: 2,
      gradient: "from-amber-400 to-orange-400",
    },
  ];

  async function handleLearnTopic() {
    if (!submission.suggestedSubTopicId || learning || learned) return;
    setLearning(true);
    setLearnError(null);

    try {
      const res = await fetch("/api/practice/learn-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subTopicId: submission.suggestedSubTopicId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Could not add topic to skills.");
      }

      setLearned(true);
      onTopicLearned?.(submission.suggestedSubTopicId);
    } catch (err) {
      setLearnError(
        err instanceof Error ? err.message : "Failed to update skills."
      );
    } finally {
      setLearning(false);
    }
  }

  const noteLines = submission.revisionNotes
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      {/* Score Overview Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl dark:shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-600 dark:text-cyan-400" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                Code Review &amp; Score
              </h3>
              {isDemoMode && (
                <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
                  Offline Review
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Evaluated <span className="font-mono text-slate-700 dark:text-slate-300">{submission.fileName}</span>
            </p>
          </div>

          <div className="flex items-baseline gap-1.5 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-violet-50 to-cyan-50 px-4 py-2.5 dark:border-cyan-400/25 dark:from-indigo-500/20 dark:via-violet-500/20 dark:to-cyan-500/20">
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 bg-clip-text text-3xl font-bold text-transparent dark:from-indigo-300 dark:via-violet-200 dark:to-cyan-300">
              {submission.totalScore}
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/ 10</span>
          </div>
        </div>

        {/* 4 Metric Progress Bars */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {metrics.map((m) => {
            const pct = Math.min(100, Math.max(0, (m.score / m.max) * 100));
            return (
              <div
                key={m.label}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-950/50"
              >
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{m.label}</span>
                  <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {m.score} / {m.max}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${m.gradient} transition-all duration-500`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Revision Notes */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-violet-600 dark:text-violet-400" />
          <h4 className="text-base font-semibold text-slate-900 dark:text-white">
            Helpful Takeaways
          </h4>
        </div>
        <div className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {noteLines.map((line, idx) => (
            <p key={idx} className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-white/5 dark:bg-slate-950/40">
              {line.replace(/^[-*]\s*/, "")}
            </p>
          ))}
        </div>
      </div>

      {/* Suggested Next Topic */}
      {submission.suggestedSubTopicId && submission.suggestedSubTopicName && (
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-violet-50 to-cyan-50 p-6 shadow-sm dark:border-indigo-400/25 dark:from-indigo-500/10 dark:via-violet-500/10 dark:to-cyan-500/10 dark:backdrop-blur-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-cyan-300">
                <Lightbulb className="h-4 w-4" />
                Up Next for You
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {submission.suggestedTopicName && (
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                    {submission.suggestedTopicName}
                  </span>
                )}
                <span className="text-lg font-semibold text-slate-900 dark:text-white">
                  {submission.suggestedSubTopicName}
                </span>
              </div>
              {submission.suggestedSummary && (
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {submission.suggestedSummary}
                </p>
              )}
              {submission.suggestedExampleCode && (
                <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-2.5 font-mono text-xs text-slate-100 dark:border-white/10 dark:bg-slate-950">
                  {submission.suggestedExampleCode}
                </pre>
              )}
              {submission.suggestedCommonMistakes && (
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  <strong>Common pitfall:</strong> {submission.suggestedCommonMistakes}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleLearnTopic}
              disabled={learning || learned}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                learned
                  ? "border border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/20 dark:text-emerald-200 cursor-default"
                  : "bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              }`}
            >
              {learning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating Skills...
                </>
              ) : learned ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Added to Your Toolkit
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Mark as Learned
                </>
              )}
            </button>
          </div>
          {learnError && (
            <p className="mt-3 text-xs text-rose-600 dark:text-rose-300">{learnError}</p>
          )}
        </div>
      )}
    </div>
  );
}
