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
  CheckCheck,
  Search,
  ChevronDown,
  ChevronUp,
  Info,
  Clock,
  Code2,
  Globe,
} from "lucide-react";

export interface SubTopicItem {
  id: string;
  code?: string | null;
  name: string;
  order: number;
  summary?: string | null;
  exampleCode?: string | null;
  commonMistakes?: string | null;
  bestPractices?: string | null;
  difficulty?: string;
  estimatedTime?: string | null;
  prerequisites?: string | null;
}

export interface TopicItem {
  id: string;
  name: string;
  order: number;
  summary?: string | null;
  learningObjectives?: string | null;
  prerequisites?: string | null;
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
  primaryCtaLabel?: string;
  onSaveSuccess?: () => void;
}

interface ComingSoonSubject {
  slug: string;
  name: string;
  description: string;
  tagline: string;
}

const COMING_SOON_SUBJECTS: ComingSoonSubject[] = [
  {
    slug: "java",
    name: "Java",
    description:
      "Object-oriented programming, collections, streams, concurrency, and enterprise fundamentals.",
    tagline: "OOP · Collections · Concurrency",
  },
  {
    slug: "html",
    name: "HTML",
    description:
      "Semantic markup, forms, accessibility, multimedia, and modern web document structure.",
    tagline: "Semantics · Forms · Accessibility",
  },
];

export default function SkillChecklist({
  subjects,
  initialCheckedIds,
  isAuthenticated,
  primaryCtaLabel,
  onSaveSuccess,
}: SkillChecklistProps) {
  const router = useRouter();
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState<string | null>(
    null
  );
  const [checkedIds, setCheckedIds] = useState<Set<string>>(
    () => new Set(initialCheckedIds)
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All");
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(() => {
    const firstTopics = subjects[0]?.topics.slice(0, 4).map((t) => t.id) ?? [];
    return new Set(firstTopics);
  });
  const [expandedSubInfo, setExpandedSubInfo] = useState<string | null>(null);

  const activeSubject = useMemo(
    () =>
      selectedSubjectSlug
        ? subjects.find((s) => s.slug === selectedSubjectSlug) ?? null
        : null,
    [subjects, selectedSubjectSlug]
  );

  const { allSubjectIds, totalCount, completedCount, progressPercent } =
    useMemo(() => {
      if (!activeSubject) {
        return {
          allSubjectIds: [] as string[],
          totalCount: 0,
          completedCount: 0,
          progressPercent: 0,
        };
      }
      const allIds = activeSubject.topics.flatMap((t) =>
        t.subTopics.map((st) => st.id)
      );
      const total = allIds.length;
      const completed = allIds.filter((id) => checkedIds.has(id)).length;
      const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        allSubjectIds: allIds,
        totalCount: total,
        completedCount: completed,
        progressPercent: pct,
      };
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

  function selectAllInSubject() {
    setSavedNotice(false);
    setError(null);
    setCheckedIds((prev) => {
      const next = new Set(prev);
      for (const id of allSubjectIds) {
        next.add(id);
      }
      return next;
    });
  }

  async function saveSkills(redirectAfter: boolean) {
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
      if (onSaveSuccess) {
        onSaveSuccess();
      } else if (redirectAfter) {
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

  const filteredTopics = useMemo(() => {
    if (!activeSubject) return [];
    const q = searchQuery.trim().toLowerCase();
    return activeSubject.topics
      .map((topic) => {
        const topicMatches =
          q.length > 0 &&
          (topic.name.toLowerCase().includes(q) ||
            (topic.summary ?? "").toLowerCase().includes(q));
        const filteredSubs = topic.subTopics.filter((st) => {
          const diffOk =
            difficultyFilter === "All" ||
            (st.difficulty ?? "Easy") === difficultyFilter;
          const queryOk =
            !q ||
            topicMatches ||
            st.name.toLowerCase().includes(q) ||
            (st.code ?? "").toLowerCase().includes(q) ||
            (st.summary ?? "").toLowerCase().includes(q);
          return diffOk && queryOk;
        });
        return { ...topic, subTopics: filteredSubs };
      })
      .filter((topic) => topic.subTopics.length > 0);
  }, [activeSubject, searchQuery, difficultyFilter]);

  function openSubject(subject: SubjectItem) {
    setSelectedSubjectSlug(subject.slug);
    setExpandedTopics(new Set(subject.topics.slice(0, 4).map((t) => t.id)));
    setExpandedSubInfo(null);
    setSearchQuery("");
    setDifficultyFilter("All");
  }

  if (subjects.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        No active subjects found. Run the database seed to load the curriculum.
      </div>
    );
  }

  if (!activeSubject) {
    const comingSoonCards = COMING_SOON_SUBJECTS.filter(
      (cs) => !subjects.some((s) => s.slug.toLowerCase() === cs.slug)
    );

    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 dark:border-white/10 dark:bg-white/5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                <Layers className="h-3.5 w-3.5" />
                <span>Curriculum Subjects</span>
              </div>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Choose a Subject
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                Select a subject below to explore its topics, check off the skills
                you already know, and customize your daily challenges.
              </p>
            </div>
          </div>
        </section>

        {!isAuthenticated && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-4 text-sm text-indigo-900 dark:border-indigo-400/30 dark:bg-indigo-500/10 dark:text-indigo-100">
            <div className="flex items-center gap-2.5">
              <Lock className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-300" />
              <span>
                You are previewing the curriculum. Sign in or create an account to
                save your checked skills and unlock personalized daily challenges.
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/login"
                className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 font-medium text-indigo-700 hover:bg-indigo-100 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.12]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-500"
              >
                Register
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const subjectIds = subject.topics.flatMap((t) =>
              t.subTopics.map((st) => st.id)
            );
            const subjectTotal = subjectIds.length;
            const subjectCompleted = subjectIds.filter((id) =>
              checkedIds.has(id)
            ).length;
            const subjectPercent =
              subjectTotal > 0
                ? Math.round((subjectCompleted / subjectTotal) * 100)
                : 0;

            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => openSubject(subject)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-white/10 dark:bg-white/5 dark:hover:border-indigo-400/50 dark:hover:bg-white/[0.07]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-500 text-white shadow-sm">
                      <Code2 className="h-5 w-5" />
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                      Active
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">
                    {subject.name}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {subject.description}
                  </p>

                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200">
                    <Layers className="h-3.5 w-3.5 text-indigo-600 dark:text-cyan-300" />
                    <span>
                      {subject.topics.length} Topics · {subjectTotal} Sub-Topics
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-4 border-t border-slate-200 pt-4 dark:border-white/10">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600 dark:text-slate-300">
                        Selected Skills
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {subjectCompleted} / {subjectTotal}{" "}
                        <span className="text-indigo-600 dark:text-cyan-300">
                          ({subjectPercent}%)
                        </span>
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={subjectPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${subject.name} skill selection progress`}
                      className="h-2 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-900/90 dark:ring-white/10"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-400 transition-all duration-500 ease-out"
                        style={{ width: `${subjectPercent}%` }}
                      />
                    </div>
                  </div>

                  <span className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all group-hover:brightness-110">
                    Open {subject.name} Topics →
                  </span>
                </div>
              </button>
            );
          })}

          {comingSoonCards.map((subject) => (
            <div
              key={subject.slug}
              aria-disabled="true"
              className="flex flex-col justify-between rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 opacity-80 dark:border-white/15 dark:bg-white/[0.02]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                    {subject.slug === "html" ? (
                      <Globe className="h-5 w-5" />
                    ) : (
                      <Code2 className="h-5 w-5" />
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-300">
                    <Sparkles className="h-3 w-3" />
                    Coming Soon
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold text-slate-700 dark:text-slate-200">
                  {subject.name}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {subject.description}
                </p>

                <div className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                  <span>{subject.tagline}</span>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-4 dark:border-white/10">
                <div className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Coming Soon</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  function toggleTopicExpand(topicId: string) {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  }

  function expandAllTopics(expand: boolean) {
    if (!activeSubject) return;
    setExpandedTopics(
      expand ? new Set(activeSubject.topics.map((t) => t.id)) : new Set()
    );
  }

  const allSubjectSelected = totalCount > 0 && completedCount === totalCount;

  return (
    <div className="space-y-6">
      {/* Subject Selector & Overall Progress Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7 dark:border-white/10 dark:bg-white/5">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedSubjectSlug(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.1] dark:hover:text-white"
              >
                ← All Subjects
              </button>

              {subjects.map((subject) => {
                const isSelected = subject.slug === activeSubject.slug;
                return (
                  <button
                    key={subject.id}
                    type="button"
                    onClick={() => openSubject(subject)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                      isSelected
                        ? "border border-indigo-300 bg-indigo-50 text-indigo-700 shadow-2xs dark:border-indigo-400/40 dark:bg-indigo-500/25 dark:text-white"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                    }`}
                  >
                    <Layers className="h-4 w-4 text-indigo-600 dark:text-cyan-300" />
                    <span>{subject.name}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {activeSubject.name} Skill Checklist
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
                {activeSubject.description}
              </p>
            </div>
          </div>

          {/* Primary Save & Go CTA */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={selectAllInSubject}
              disabled={allSubjectSelected}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.1]"
            >
              <CheckCheck className="h-4 w-4 text-indigo-600 dark:text-cyan-300" />
              <span>Select All (Default)</span>
            </button>

            {isAuthenticated && !onSaveSuccess && (
              <button
                type="button"
                onClick={() => saveSkills(false)}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.1]"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                )}
                <span>Save Progress</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => saveSkills(true)}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>
                    {primaryCtaLabel ||
                      (isAuthenticated
                        ? "Save & Continue"
                        : "Sign In to Save Skills")}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6 border-t border-slate-200 pt-5 dark:border-white/10">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-slate-600 dark:text-slate-300">
              Selected Skills
            </span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {completedCount} / {totalCount} sub-topics{" "}
              <span className="ml-1 text-indigo-600 dark:text-cyan-300">
                ({progressPercent}%)
              </span>
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall skill selection progress"
            className="h-3 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200 dark:bg-slate-900/90 dark:ring-white/10"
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-4 text-sm text-indigo-900 dark:border-indigo-400/30 dark:bg-indigo-500/10 dark:text-indigo-100">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-300" />
            <span>
              You are previewing the curriculum. Sign in or create an account to
              save your checked skills and unlock personalized daily challenges.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/login"
              className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 font-medium text-indigo-700 hover:bg-indigo-100 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.12]"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-indigo-600 px-3 py-1.5 font-semibold text-white hover:bg-indigo-500"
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
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
          <span>
            Your skill checklist has been saved! Daily challenges will adapt to
            your selected topics.
          </span>
        </div>
      )}

      {/* Search & Difficulty Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-white/5">
        <div className="relative flex-1 min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${activeSubject.topics.length} topics & ${totalCount} sub-topics (e.g., decorators, asyncio, dicts)...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-slate-900/70 dark:text-white dark:placeholder-slate-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["All", "Easy", "Medium", "Hard"] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDifficultyFilter(level)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                difficultyFilter === level
                  ? "bg-indigo-600 text-white dark:bg-indigo-500"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
              }`}
            >
              {level}
            </button>
          ))}
          <button
            type="button"
            onClick={() =>
              expandAllTopics(
                expandedTopics.size < activeSubject.topics.length
              )
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
          >
            {expandedTopics.size < activeSubject.topics.length
              ? "Expand All"
              : "Collapse All"}
          </button>
        </div>
      </div>

      {/* Topic Cards List */}
      <div className="space-y-4">
        {filteredTopics.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
            No topics match your current filter. Try clearing your search.
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const fullTopic =
              activeSubject.topics.find((t) => t.id === topic.id) ?? topic;
            const topicCompleted = fullTopic.subTopics.filter((st) =>
              checkedIds.has(st.id)
            ).length;
            const topicTotal = fullTopic.subTopics.length;
            const allSelected = topicTotal > 0 && topicCompleted === topicTotal;
            const isExpanded =
              searchQuery.trim().length > 0 ||
              difficultyFilter !== "All" ||
              expandedTopics.has(topic.id);

            return (
              <section
                key={topic.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 sm:p-6 dark:border-white/10 dark:bg-white/5 dark:hover:border-indigo-400/35"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTopicExpand(topic.id)}
                    className="flex flex-1 min-w-0 items-start gap-3 text-left"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-600 ring-1 ring-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-400/30">
                      {topic.order}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white">
                        {topic.name.replace(/^\d+\.\s*/, "")}
                      </h2>
                      {topic.summary && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {topic.summary}
                        </p>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                      {topicCompleted}/{topicTotal}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTopicAll(fullTopic, !allSelected)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-indigo-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-cyan-300 dark:hover:border-cyan-400/40 dark:hover:bg-cyan-500/10"
                    >
                      {allSelected ? "Clear" : "Select All"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTopicExpand(topic.id)}
                      aria-label={isExpanded ? "Collapse topic" : "Expand topic"}
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <ul className="mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-200 pt-4 md:grid-cols-2 dark:border-white/10">
                    {topic.subTopics.map((subTopic) => {
                      const isChecked = checkedIds.has(subTopic.id);
                      const infoOpen = expandedSubInfo === subTopic.id;
                      const diff = subTopic.difficulty ?? "Easy";
                      const diffColor =
                        diff === "Hard"
                          ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-400/30"
                          : diff === "Medium"
                            ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/30"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/30";

                      return (
                        <li
                          key={subTopic.id}
                          className={`rounded-xl border transition-all ${
                            isChecked
                              ? "border-emerald-300 bg-emerald-50/60 dark:border-emerald-400/35 dark:bg-emerald-500/10"
                              : "border-slate-200 bg-slate-50/60 dark:border-white/5 dark:bg-white/[0.02]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 px-3.5 py-2.5">
                            <label className="group flex flex-1 min-w-0 cursor-pointer items-start gap-3">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleSubTopic(subTopic.id)}
                                className="sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  isChecked
                                    ? "border-emerald-500 bg-gradient-to-br from-emerald-500 to-cyan-500 text-white shadow-xs dark:border-emerald-400 dark:from-emerald-400 dark:to-cyan-400 dark:text-slate-950"
                                    : "border-slate-300 bg-white group-hover:border-indigo-400 dark:border-slate-500 dark:bg-slate-900/80"
                                }`}
                              >
                                {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {subTopic.code && (
                                    <span className="font-mono text-[11px] font-semibold text-indigo-600 dark:text-cyan-300">
                                      {subTopic.code}
                                    </span>
                                  )}
                                  <span className="text-sm font-medium text-slate-900 dark:text-white break-words">
                                    {subTopic.name}
                                  </span>
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <span
                                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${diffColor}`}
                                  >
                                    {diff}
                                  </span>
                                  {subTopic.estimatedTime && (
                                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                      <Clock className="h-3 w-3" />
                                      {subTopic.estimatedTime}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </label>

                            {subTopic.summary && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSubInfo(infoOpen ? null : subTopic.id)
                                }
                                aria-label="View lesson summary"
                                className="mt-0.5 shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-indigo-600 dark:hover:bg-white/10 dark:hover:text-cyan-300"
                              >
                                <Info className="h-4 w-4" />
                              </button>
                            )}
                          </div>

                          {infoOpen && subTopic.summary && (
                            <div className="space-y-2 border-t border-slate-200/80 px-3.5 py-3 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
                              <p className="leading-relaxed">{subTopic.summary}</p>
                              {subTopic.exampleCode && (
                                <pre className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-2.5 font-mono text-[11px] text-slate-100 dark:border-white/10 dark:bg-slate-950">
                                  {subTopic.exampleCode}
                                </pre>
                              )}
                              {subTopic.commonMistakes && (
                                <p className="text-rose-700 dark:text-rose-300">
                                  <strong>Watch out:</strong> {subTopic.commonMistakes}
                                </p>
                              )}
                              {subTopic.bestPractices && (
                                <p className="text-emerald-700 dark:text-emerald-300">
                                  <strong>Best practice:</strong> {subTopic.bestPractices}
                                </p>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })
        )}
      </div>

      {/* Bottom CTA */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Selected{" "}
          <span className="font-semibold text-slate-900 dark:text-white">
            {completedCount}
          </span>{" "}
          skills in{" "}
          <span className="font-medium text-indigo-600 dark:text-cyan-300">
            {activeSubject.name}
          </span>
          . Ready to put them into practice?
        </p>
        <button
          type="button"
          onClick={() => saveSkills(true)}
          disabled={saving}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <span>
                {primaryCtaLabel ||
                  (isAuthenticated
                    ? "Save & Continue"
                    : "Sign In to Continue")}
              </span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
