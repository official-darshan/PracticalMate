"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Code2,
  FileCode2,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Upload,
} from "lucide-react";
import EvaluationPanel, {
  SubmissionEvaluation,
} from "@/components/EvaluationPanel";

interface DailyProblem {
  id: string;
  dateKey: string;
  title: string;
  prompt: string;
  difficulty: string;
  targetSubTopics: string[];
  createdAt: string;
}

interface DailyResponse {
  needsSkills?: boolean;
  isDemoMode?: boolean;
  learnedCount?: number;
  problem?: DailyProblem;
  latestSubmission?: SubmissionEvaluation | null;
  error?: string;
}

const DIFFICULTY_STYLES: Record<string, string> = {
  Easy: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
  Medium: "border-amber-400/30 bg-amber-500/15 text-amber-300",
  Hard: "border-rose-400/30 bg-rose-500/15 text-rose-300",
};

export default function PracticeWorkspace() {
  const [loading, setLoading] = useState(true);
  const [needsSkills, setNeedsSkills] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [learnedCount, setLearnedCount] = useState(0);
  const [problem, setProblem] = useState<DailyProblem | null>(null);
  const [submission, setSubmission] = useState<SubmissionEvaluation | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<"paste" | "upload">("paste");
  const [code, setCode] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [generatingNew, setGeneratingNew] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const applyDailyData = useCallback((data: DailyResponse) => {
    if (data.needsSkills) {
      setNeedsSkills(true);
      setProblem(null);
      setSubmission(null);
      return;
    }

    setNeedsSkills(false);
    setIsDemoMode(Boolean(data.isDemoMode));
    setLearnedCount(data.learnedCount ?? 0);
    setProblem(data.problem ?? null);
    setSubmission(data.latestSubmission ?? null);
    if (data.latestSubmission?.code) {
      setCode(data.latestSubmission.code);
    } else {
      setCode("");
    }
  }, []);

  const loadDailyProblem = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/practice/daily", { cache: "no-store" });
      const data = (await res.json()) as DailyResponse;

      if (!res.ok) {
        throw new Error(data.error || "Failed to load daily problem.");
      }

      applyDailyData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load daily practice."
      );
    } finally {
      setLoading(false);
    }
  }, [applyDailyData]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/practice/daily", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as DailyResponse;
        if (!res.ok) {
          throw new Error(data.error || "Failed to load daily problem.");
        }
        if (!cancelled) {
          applyDailyData(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load daily practice."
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
  }, [applyDailyData]);

  async function handleGenerateBonus() {
    if (generatingNew) return;
    setGeneratingNew(true);
    setSubmitError(null);
    setError(null);
    try {
      const res = await fetch("/api/practice/daily", { method: "POST" });
      const data = (await res.json()) as DailyResponse;
      if (!res.ok) {
        throw new Error(data.error || "Could not generate a new problem.");
      }
      setIsDemoMode(Boolean(data.isDemoMode));
      setLearnedCount(data.learnedCount ?? learnedCount);
      setProblem(data.problem ?? null);
      setSubmission(null);
      setCode("");
      setSelectedFile(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate new problem."
      );
    } finally {
      setGeneratingNew(false);
    }
  }

  function handleFilePick(file: File | null) {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".py") && !lower.endsWith(".txt")) {
      setSubmitError("Only .py or .txt files are supported.");
      return;
    }
    setSubmitError(null);
    setSelectedFile(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!problem || submitting) return;

    setSubmitError(null);
    setSubmitting(true);

    try {
      let res: Response;
      if (mode === "upload") {
        if (!selectedFile) {
          throw new Error("Please choose a .py or .txt file to upload.");
        }
        const formData = new FormData();
        formData.append("problemId", problem.id);
        formData.append("file", selectedFile);
        res = await fetch("/api/practice/submit", {
          method: "POST",
          body: formData,
        });
      } else {
        if (!code.trim()) {
          throw new Error("Please paste your Python solution before submitting.");
        }
        res = await fetch("/api/practice/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            problemId: problem.id,
            code,
            fileName: "solution.py",
          }),
        });
      }

      const data = (await res.json()) as {
        submission?: SubmissionEvaluation;
        isDemoMode?: boolean;
        error?: string;
      };

      if (!res.ok || !data.submission) {
        throw new Error(data.error || "Evaluation failed.");
      }

      setSubmission(data.submission);
      if (typeof data.isDemoMode === "boolean") {
        setIsDemoMode(data.isDemoMode);
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit solution."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/5 p-10 backdrop-blur-xl">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <p className="mt-4 text-sm text-slate-300">
          Preparing today&apos;s Python practice challenge...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8 backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <h3 className="text-base font-semibold text-white">
              Something went wrong
            </h3>
            <p className="mt-1 text-sm text-rose-200">{error}</p>
            <button
              type="button"
              onClick={loadDailyProblem}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/15 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (needsSkills) {
    return (
      <div className="rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-indigo-500/10 via-violet-500/10 to-cyan-500/10 p-8 sm:p-12 text-center backdrop-blur-xl shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-white">
          Check Your Python Skills First
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
          Tell PraticalMate which Python concepts you already know so we can
          craft a daily critical-thinking problem tailored to your exact level.
        </p>
        <Link
          href="/skills"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
        >
          Go to Skills Checklist
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (!problem) return null;

  const difficultyClass =
    DIFFICULTY_STYLES[problem.difficulty] ??
    "border-white/20 bg-white/10 text-slate-200";

  return (
    <div className="space-y-6">
      {/* Top Status & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Daily Challenge · {problem.dateKey}
          </span>
          <span className="rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
            {learnedCount} Python {learnedCount === 1 ? "skill" : "skills"} active
          </span>
          {isDemoMode && (
            <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
              Demo Mode (No API Key)
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleGenerateBonus}
          disabled={generatingNew}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 disabled:opacity-50 cursor-pointer"
        >
          {generatingNew ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5 text-cyan-300" />
          )}
          New Bonus Problem
        </button>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Problem Statement */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${difficultyClass}`}
              >
                {problem.difficulty}
              </span>
              <span className="text-xs text-slate-400">Python</span>
            </div>

            <h2 className="mt-4 text-xl font-bold tracking-tight text-white">
              {problem.title}
            </h2>

            {problem.targetSubTopics.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {problem.targetSubTopics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-lg border border-cyan-400/20 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-200"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 rounded-xl border border-white/10 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-200 font-sans space-y-3">
              {problem.prompt
                .replace(/`([^`]+)`/g, "$1")
                .split(/\n{2,}/)
                .map((block, idx) => {
                  const lines = block.split("\n").filter((l) => l.trim().length > 0);
                  if (lines.length === 0) return null;
                  const headingMatch = lines[0].match(
                    /^(Problem Statement|Story \/ Goal|Goal|What to keep in mind|What your code should do|Requirements|Rules \/ Constraints|Examples?|Constraints):$/i
                  );
                  if (headingMatch) {
                    return (
                      <div key={idx} className="space-y-1.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                          {headingMatch[1]}
                        </h4>
                        <div className="space-y-1 text-slate-200">
                          {lines.slice(1).map((line, lineIdx) => (
                            <p key={lineIdx} className="leading-relaxed">
                              {line}
                            </p>
                          ))}
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={idx} className="space-y-1">
                      {lines.map((line, lineIdx) => (
                        <p key={lineIdx} className="leading-relaxed">
                          {line}
                        </p>
                      ))}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right: Code Submission */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-indigo-400" />
                <h3 className="text-base font-semibold text-white">
                  Submit Solution
                </h3>
              </div>

              {/* Mode Tabs */}
              <div className="inline-flex rounded-xl border border-white/10 bg-slate-950/60 p-1">
                <button
                  type="button"
                  onClick={() => setMode("paste")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    mode === "paste"
                      ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  Paste Code
                </button>
                <button
                  type="button"
                  onClick={() => setMode("upload")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    mode === "upload"
                      ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload File
                </button>
              </div>
            </div>

            {mode === "paste" ? (
              <div className="mt-4">
                <label className="mb-2 block text-xs font-medium text-slate-400">
                  Python Code (`solution.py`)
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={14}
                  spellCheck={false}
                  placeholder={`def solve(...):\n    # Write your clean, edge-case-safe Python solution here\n    pass`}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/80 p-4 font-mono text-sm leading-relaxed text-slate-100 placeholder-slate-500 focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
                />
              </div>
            ) : (
              <div className="mt-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".py,.txt"
                  onChange={(e) => handleFilePick(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFilePick(e.dataTransfer.files?.[0] ?? null);
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex min-h-[240px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                    isDragging
                      ? "border-cyan-400 bg-cyan-500/10"
                      : "border-white/15 bg-slate-950/50 hover:border-indigo-400/50 hover:bg-slate-950/70"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-cyan-300">
                    <Upload className="h-6 w-6" />
                  </div>
                  {selectedFile ? (
                    <div className="mt-3 space-y-1">
                      <p className="font-mono text-sm font-semibold text-white">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {(selectedFile.size / 1024).toFixed(1)} KB · Click to
                        replace
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-1">
                      <p className="text-sm font-medium text-white">
                        Drag &amp; drop your <span className="font-mono text-cyan-300">.py</span> or{" "}
                        <span className="font-mono text-cyan-300">.txt</span> file here
                      </p>
                      <p className="text-xs text-slate-400">
                        or click to browse from your computer
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {submitError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                {submitError}
              </div>
            )}

            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Scored on Correctness (4), Efficiency (2), Readability (2), Edge
                Cases (2).
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Evaluating...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit &amp; Evaluate
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Evaluation Results */}
      {submission && (
        <EvaluationPanel
          key={submission.id}
          submission={submission}
          isDemoMode={isDemoMode}
          onTopicLearned={() => setLearnedCount((c) => c + 1)}
        />
      )}
    </div>
  );
}
