import { Suspense } from "react";
import Link from "next/link";
import { Award, Lock } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import SkillCardView from "@/components/SkillCardView";

async function SkillCardContent() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-12">
        <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-white/5 dark:shadow-2xl dark:backdrop-blur-xl sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Lock className="h-6 w-6" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-medium text-cyan-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300">
            <Award className="h-3.5 w-3.5" />
            PraticalMate Verified Skill Card
          </div>

          <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Sign in to view your Skill Card
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            See your verified Python topics, daily practice streak, and code
            review scores—and download your PDF Skill Card anytime.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-slate-200 bg-slate-50 px-6 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <SkillCardView />;
}

export default function SkillCardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-12 text-sm text-slate-500 dark:text-slate-400">
          Loading Skill Card...
        </div>
      }
    >
      <SkillCardContent />
    </Suspense>
  );
}
