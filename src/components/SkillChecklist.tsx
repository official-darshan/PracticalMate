"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import {
  Check,
  Sparkles,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Layers,
  Lock,
} from "lucide-react";

export interface SubTopicItem {
  id: string;
  name: string;
  order: number;
}

export interface TopicItem {
  id: string;
  name: string;
  order: number;
  subTopics: SubTopicItem[];
}

export interface SubjectItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  topics: TopicItem[];
}

interface SkillChecklistProps {
  subjects: SubjectItem[];
  initialCheckedIds: string[];
  isAuthenticated: boolean;
}

export default function SkillChecklist({
  subjects,
  initialCheckedIds,
  isAuthenticated,
}: SkillChecklistProps) {
  const router = useRouter();
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState<string>(
    subjects[0]?.slug ?? "python"
  );
  const [checkedIds, setCheckedIds] = useState<Set<string>>(
    () => new Set(initialCheckedIds)
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeSubject = useMemo(
    () =>
      subjects.find((s) => s.slug === selectedSubjectSlug) ?? subjects[0] ?? null,
    [subjects, selectedSubjectSlug]
  );

  const { totalCount, completedCount, progressPercent } = useMemo(() => {
    if (!activeSubject) {
      return { totalCount: 0, completedCount: 0, progressPercent: 0 };
    }
    const allIds = activeSubject.topics.flatMap((t) =>
      t.subTopics.map((st) => st.id)
    );
    const total = allIds.length;
    const completed = allIds.filter((id) => checkedIds.has(id)).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { totalCount: total, completedCount: completed, progressPercent: pct };
  }, [activeSubject, checkedIds]);

  function toggleSubTopic(subTopicId: string) {
    setSavedNotice(false);
    setError(null);
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(subTopicId)) {
        next.delete(subTopicId);
      } else {
        next.add(subTopicId);
      }
      return next;
    });
  }

  function setTopicAll(topic: TopicItem, selectAll: boolean) {
    setSavedNotice(false);
    setError(null);
    setCheckedIds((prev) => {
      const next = new Set(prev);
      for (const st of topic.subTopics) {
        if (selectAll) {
          next.add(st.id);
        } else {
          next.delete(st.id);
        }
      }
      return next;
    });
  }

  async function saveSkills(redirectToPractice: boolean) {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    setSaving(true);
    setError(null);
    setSavedNotice(false);

    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subTopicIds: Array.from(checkedIds) }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not save your skill checklist.");
        return;
      }

      if (Array.isArray(data.checkedSubTopicIds)) {
        setCheckedIds(new Set(data.checkedSubTopicIds));
      }

      setSavedNotice(true);
      if (redirectToPractice) {
        router.push("/");
        router.refresh();
      } else {
        router.refresh();
      }
    } catch {
      setError("Network error while saving. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!activeSubject) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center text-slate-300">
        No active subjects found. Run the database seed to load the curriculum.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Subject Selector & Overall Progress Card */}
      <section className="glass-card rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {subjects.map((subject) => {
                const isSelected = subject.slug === activeSubject.slug;
                return (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => setSelectedSubjectSlug(subject.slug)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                      isSelected
                        ? "bg-gradient-to-r from-indigo-500/30 via-violet-500/30 to-cyan-500/25 text-white border border-indigo-400/40 shadow-sm shadow-indigo-500/20"
                        : "border border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/[0.08] hover:text-white"
                    }`}
                  >
                    <Layers className="h-4 w-4 text-cyan-300" />
                    <span>{subject.name}</span>
                  </button>
                );
              })}

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-medium text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                More subjects coming soon
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {activeSubject.name} Skill Checklist
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-300">
                {activeSubject.description}
              </p>
            </div>
          </div>

          {/* Primary Save & Go CTA */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => saveSkills(false)}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/[0.1] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
                <span>Save Progress</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => saveSkills(true)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>
                    {isAuthenticated
                      ? "Save & Go to Daily Practice"
                      : "Sign In to Save Skills"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-300">
              Overall Mastery Progress
            </span>
            <span className="font-semibold text-white">
              {completedCount} / {totalCount} sub-topics{" "}
              <span className="ml-1 text-cyan-300">({progressPercent}%)</span>
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall skill mastery progress"
            className="h-3 w-full overflow-hidden rounded-full bg-slate-900/90 ring-1 ring-white/10"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Auth prompt if guest */}
      {!isAuthenticated && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-400/30 bg-indigo-500/10 px-5 py-4 text-sm text-indigo-100">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-indigo-300" />
            <span>
              You are previewing the curriculum. Sign in or create an account to
              save your checked skills and unlock personalized daily challenges.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/login"
              className="rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 font-medium text-white hover:bg-white/[0.12]"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-indigo-500 px-3 py-1.5 font-semibold text-white hover:bg-indigo-400"
            >
              Register
            </Link>
          </div>
        </div>
      )}

      {/* Status Banners */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Your skill checklist has been saved! Daily challenges will adapt to
            your selected topics.
          </span>
        </div>
      )}

      {/* Topic Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {activeSubject.topics.map((topic) => {
          const topicCompleted = topic.subTopics.filter((st) =>
            checkedIds.has(st.id)
          ).length;
          const topicTotal = topic.subTopics.length;
          const allSelected = topicTotal > 0 && topicCompleted === topicTotal;

          return (
            <section
              key={topic.id}
              className="glass-card glass-card-hover flex flex-col rounded-2xl p-5 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-500/20 text-xs font-bold text-indigo-300 ring-1 ring-indigo-400/30">
                    {topic.order}
                  </span>
                  <h2 className="text-lg font-semibold text-white">
                    {topic.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs font-medium text-slate-300">
                    {topicCompleted}/{topicTotal}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTopicAll(topic, !allSelected)}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-cyan-300 transition-colors hover:border-cyan-400/40 hover:bg-cyan-500/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                  >
                    {allSelected ? "Clear" : "Select All"}
                  </button>
                </div>
              </div>

              <ul className="space-y-2">
                {topic.subTopics.map((subTopic) => {
                  const isChecked = checkedIds.has(subTopic.id);
                  return (
                    <li key={subTopic.id}>
                      <label
                        className={`group flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-all ${
                          isChecked
                            ? "border-emerald-400/35 bg-emerald-500/10 text-white"
                            : "border-white/5 bg-white/[0.02] text-slate-300 hover:border-white/15 hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleSubTopic(subTopic.id)}
                          className="sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                            isChecked
                              ? "border-emerald-400 bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 shadow-sm shadow-emerald-500/30"
                              : "border-slate-500 bg-slate-900/80 group-hover:border-indigo-400"
                          }`}
                        >
                          {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        </span>
                        <span className="font-mono text-[13px] tracking-tight">
                          {subTopic.name}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Bottom Sticky-Feel CTA */}
      <div className="glass-card flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl p-5">
        <p className="text-sm text-slate-300">
          Selected{" "}
          <span className="font-semibold text-white">{completedCount}</span>{" "}
          skills in <span className="text-cyan-300">{activeSubject.name}</span>.
          Ready to put them into practice?
        </p>
        <button
          type="button"
          onClick={() => saveSkills(true)}
          disabled={saving}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span>
                {isAuthenticated
                  ? "Save & Go to Daily Practice"
                  : "Sign In to Continue"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
