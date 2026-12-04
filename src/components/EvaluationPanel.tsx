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
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">
                AI 4-Metric Evaluation
              </h3>
              {isDemoMode && (
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                  Demo Mode
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Evaluated <span className="font-mono text-slate-300">{submission.fileName}</span>
            </p>
          </div>

          <div className="flex items-baseline gap-1.5 rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-cyan-500/20 px-4 py-2.5">
            <span className="bg-gradient-to-r from-indigo-300 via-violet-200 to-cyan-300 bg-clip-text text-3xl font-bold text-transparent">
              {submission.totalScore}
            </span>
            <span className="text-sm font-medium text-slate-400">/ 10</span>
          </div>
        </div>

        {/* 4 Metric Progress Bars */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {metrics.map((m) => {
            const pct = Math.min(100, Math.max(0, (m.score / m.max) * 100));
            return (
              <div
                key={m.label}
                className="rounded-xl border border-white/10 bg-slate-950/50 p-3.5"
              >
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-200">{m.label}</span>
                  <span className="font-mono text-xs font-semibold text-slate-300">
                    {m.score} / {m.max}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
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
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl">
        <div className="mb-3 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-violet-400" />
          <h4 className="text-base font-semibold text-white">
            Simple Revision Notes
          </h4>
        </div>
        <div className="space-y-2 text-sm leading-relaxed text-slate-300">
          {noteLines.map((line, idx) => (
            <p key={idx} className="rounded-lg bg-slate-950/40 px-3.5 py-2.5 border border-white/5">
              {line.replace(/^[-*]\s*/, "")}
            </p>
          ))}
        </div>
      </div>

      {/* Suggested Next Topic */}
      {submission.suggestedSubTopicId && submission.suggestedSubTopicName && (
        <div className="rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-cyan-500/10 p-6 backdrop-blur-xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                <Lightbulb className="h-4 w-4" />
                Suggested Next Topic
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {submission.suggestedTopicName && (
                  <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-300">
                    {submission.suggestedTopicName}
                  </span>
                )}
                <span className="text-lg font-semibold text-white">
                  {submission.suggestedSubTopicName}
                </span>
              </div>
              {submission.suggestedSummary && (
                <p className="text-sm text-slate-300">
                  {submission.suggestedSummary}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleLearnTopic}
              disabled={learning || learned}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                learned
                  ? "border border-emerald-400/30 bg-emerald-500/20 text-emerald-200 cursor-default"
                  : "bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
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
                  Added to Your Skills
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  I&apos;ve Learned This Topic
                </>
              )}
            </button>
          </div>
          {learnError && (
            <p className="mt-3 text-xs text-rose-300">{learnError}</p>
          )}
        </div>
      )}
    </div>
  );
}
