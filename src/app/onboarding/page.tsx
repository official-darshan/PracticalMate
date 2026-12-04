"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, UserCheck, Sparkles, ArrowLeft } from "lucide-react";
import ProfileForm, { type ProfileUser } from "@/components/ProfileForm";
import SkillChecklist, { type SubjectItem } from "@/components/SkillChecklist";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [initialCheckedIds, setInitialCheckedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [profileRes, skillsRes] = await Promise.all([
          fetch("/api/profile"),
          fetch("/api/skills"),
        ]);

        if (profileRes.status === 401) {
          router.push("/login");
          return;
        }

        if (!profileRes.ok || !skillsRes.ok) {
          if (active) setError("Could not load onboarding data.");
          return;
        }

        const profileData = await profileRes.json();
        const skillsData = await skillsRes.json();

        if (!active) return;

        const loadedUser = profileData.user;
        const loadedSubjects: SubjectItem[] = skillsData.subjects || [];
        const serverChecked: string[] = skillsData.checkedSubTopicIds || [];

        // All sub-topics selected by default if user has none saved yet
        const defaultChecked =
          serverChecked.length > 0
            ? serverChecked
            : loadedSubjects.flatMap((s) =>
                s.topics.flatMap((t) => t.subTopics.map((st) => st.id))
              );

        setUser(loadedUser);
        setSubjects(loadedSubjects);
        setInitialCheckedIds(defaultChecked);

        if (loadedUser?.profileCompleted && !loadedUser?.skillsCompleted) {
          setStep(2);
        } else if (loadedUser?.profileCompleted && loadedUser?.skillsCompleted) {
          router.push("/");
          return;
        }
      } catch {
        if (active) setError("Network error while loading onboarding.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600 dark:text-cyan-400" />
          <span>Preparing your onboarding workspace...</span>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <p className="text-sm text-rose-600 dark:text-rose-300">
          {error || "Unable to load your profile."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Stepper Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-cyan-300">
              Step {step} of 2
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {step === 1 ? "Complete Your Profile" : "Select Your Python Skills"}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {step === 1
                ? "Tell us a bit about yourself to personalize your learning experience."
                : "All sub-topics are selected by default. Uncheck any you want to skip or focus on later."}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                step === 1
                  ? "bg-indigo-600 text-white"
                  : "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-400/30"
              }`}
            >
              {step > 1 ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <UserCheck className="h-3.5 w-3.5" />
              )}
              <span>1. Profile</span>
            </span>
            <span className="h-px w-4 bg-slate-300 dark:bg-white/20" />
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                step === 2
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>2. Skills</span>
            </span>
          </div>
        </div>
      </div>

      {/* Step Content */}
      {step === 1 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-white/5">
          <ProfileForm
            initialUser={user}
            submitLabel="Save & Continue to Skills"
            onSuccess={(updated) => {
              setUser(updated);
              setStep(2);
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Profile Setup</span>
          </button>

          <SkillChecklist
            subjects={subjects}
            initialCheckedIds={initialCheckedIds}
            isAuthenticated={true}
            primaryCtaLabel="Finish Setup & Go to Home"
            onSaveSuccess={() => {
              router.push("/");
              router.refresh();
            }}
          />
        </div>
      )}
    </div>
  );
}
