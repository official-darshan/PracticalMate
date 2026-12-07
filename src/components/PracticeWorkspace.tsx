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
  Easy: "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  Medium:
    "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300",
  Hard: "border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300",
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
      <div className="flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-10 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600 dark:text-cyan-400" />
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
          Getting today&apos;s Python challenge ready for you...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-300 bg-rose-50 p-8 dark:border-rose-500/30 dark:bg-rose-500/10 dark:backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Something went wrong
            </h3>
            <p className="mt-1 text-sm text-rose-700 dark:text-rose-200">{error}</p>
            <button
              type="button"
              onClick={loadDailyProblem}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 cursor-pointer"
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
      <div className="rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-violet-50 to-cyan-50 p-8 sm:p-12 text-center shadow-sm dark:border-indigo-400/25 dark:from-indigo-500/10 dark:via-violet-500/10 dark:to-cyan-500/10 dark:backdrop-blur-xl dark:shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-300 bg-cyan-100 text-cyan-700 dark:border-cyan-400/30 dark:bg-cyan-500/15 dark:text-cyan-300">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-slate-900 dark:text-white">
          Check Your Python Skills First
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Let us know which Python topics you&apos;re already comfortable with
          so we can pick a challenge that fits just right.
        </p>
        <Link
          href="/skills"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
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
    "border-slate-300 bg-slate-100 text-slate-700 dark:border-white/20 dark:bg-white/10 dark:text-slate-200";

  return (
    <div className="space-y-6">
      {/* Top Status & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Daily Challenge · {problem.dateKey}
          </span>
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
            {learnedCount} Python {learnedCount === 1 ? "skill" : "skills"} active
          </span>
          {isDemoMode && (
            <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
              Offline Practice Mode
            </span>
          )}
        </div>

        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
          1 new challenge every 24h
        </span>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Problem Statement */}
        <div className="lg:col-span-5 space-y-5">
          <div className="card-3d rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${difficultyClass}`}
              >
                {problem.difficulty}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">Python</span>
            </div>

            <h2 className="mt-4 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              {problem.title}
            </h2>

            {problem.targetSubTopics.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {problem.targetSubTopics.map((topic) => (
                  <span
                    key={topic}
                    className="rounded-lg border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-xs font-medium text-cyan-700 dark:border-cyan-400/20 dark:bg-cyan-500/10 dark:text-cyan-200"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 font-sans space-y-4 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-200">
              {(() => {
                const normalized = problem.prompt
                  .replace(/`([^`]+)`/g, "$1")
                  .replace(
                    /\s*(Problem Statement:|How to Solve:|Story \/ Goal:|Goal:|What to keep in mind:|What your code should do:|Requirements:|Rules \/ Constraints:|Examples?:|Example \d+:|Constraints:)/gi,
                    "\n\n$1\n"
                  )
                  .replace(/\s+(-\s+)/g, "\n- ")
                  .replace(/\s+(Input:|Output:|Explanation:)/gi, "\n$1")
                  .trim();

                const renderInlineBold = (text: string) => {
                  const parts = text.split(/(\*\*[^*]+\*\*)/g);
                  return parts.map((part, i) => {
                    if (part.startsWith("**") && part.endsWith("**")) {
                      return (
                        <strong
                          key={i}
                          className="font-semibold text-slate-900 dark:text-white"
                        >
                          {part.slice(2, -2)}
                        </strong>
                      );
                    }
                    return <span key={i}>{part}</span>;
                  });
                };

                return normalized
                  .split(/\n{2,}/)
                  .map((block, idx) => {
                    const lines = block
                      .split("\n")
                      .map((l) => l.trim())
                      .filter((l) => l.length > 0);
                    if (lines.length === 0) return null;

                    const headingMatch = lines[0].match(
                      /^(Problem Statement|How to Solve|Story \/ Goal|Goal|What to keep in mind|What your code should do|Requirements|Rules \/ Constraints|Examples?|Example \d+|Constraints):$/i
                    );

                    const bodyLines = headingMatch ? lines.slice(1) : lines;

                    return (
                      <div key={idx} className="space-y-2">
                        {headingMatch && (
                          <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-cyan-300">
                            {headingMatch[1]}
                          </h4>
                        )}
                        <div className="space-y-1.5">
                          {bodyLines.map((line, lineIdx) => {
                            if (line.startsWith("- ")) {
                              return (
                                <div
                                  key={lineIdx}
                                  className="flex items-start gap-2 pl-1"
                                >
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500 dark:bg-cyan-400" />
                                  <p className="leading-relaxed">
                                    {renderInlineBold(line.slice(2))}
                                  </p>
                                </div>
                              );
                            }
                            const ioMatch = line.match(
                              /^(Input|Output|Explanation):\s*(.*)$/i
                            );
                            if (ioMatch) {
                              return (
                                <p key={lineIdx} className="leading-relaxed">
                                  <strong className="font-semibold text-slate-900 dark:text-white">
                                    {ioMatch[1]}:
                                  </strong>{" "}
                                  {renderInlineBold(ioMatch[2])}
                                </p>
                              );
                            }
                            return (
                              <p key={lineIdx} className="leading-relaxed">
                                {renderInlineBold(line)}
                              </p>
                            );
                          })}
                        </div>
                      </div>
                    );
                  });
              })()}
            </div>
          </div>
        </div>

        {/* Right: Code Submission */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="card-3d rounded-2xl p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Code2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Submit Solution
                </h3>
              </div>

              {/* Mode Tabs */}
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-white/10 dark:bg-slate-950/60">
                <button
                  type="button"
                  onClick={() => setMode("paste")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    mode === "paste"
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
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
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload File
                </button>
              </div>
            </div>

            {mode === "paste" ? (
              <div className="mt-4">
                <label className="mb-2 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Python Code (`solution.py`)
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={14}
                  spellCheck={false}
                  placeholder={`def solve(...):\n    # Write your Python solution here—don't worry about perfection on the first try\n    pass`}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm leading-relaxed text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-cyan-400/50 dark:focus:ring-cyan-400/20"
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
                      ? "border-indigo-500 bg-indigo-50 dark:border-cyan-400 dark:bg-cyan-500/10"
                      : "border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-slate-100 dark:border-white/15 dark:bg-slate-950/50 dark:hover:border-indigo-400/50 dark:hover:bg-slate-950/70"
                  }`}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-indigo-600 dark:border-white/10 dark:bg-white/5 dark:text-cyan-300">
                    <Upload className="h-6 w-6" />
                  </div>
                  {selectedFile ? (
                    <div className="mt-3 space-y-1">
                      <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {(selectedFile.size / 1024).toFixed(1)} KB · Click to
                        replace
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3 space-y-1">
                      <p className="text-sm font-medium text-slate-800 dark:text-white">
                        Drag &amp; drop your <span className="font-mono text-indigo-600 dark:text-cyan-300">.py</span> or{" "}
                        <span className="font-mono text-indigo-600 dark:text-cyan-300">.txt</span> file here
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        or click to browse from your computer
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {submitError && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                {submitError}
              </div>
            )}

            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Scored on Correctness (4), Efficiency (2), Readability (2), Edge
                Cases (2).
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Reviewing your code...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Check My Solution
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
