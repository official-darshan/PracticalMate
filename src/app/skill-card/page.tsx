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
        <div className="w-full rounded-3xl border border-white/10 bg-white/5 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
            <Lock className="h-6 w-6" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <Award className="h-3.5 w-3.5" />
            PraticalMate Skill Card
          </div>

          <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
            Sign in to view your Skill Card
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Track your verified Python topics, daily practice streak, 4-metric
            AI scores, and download your PDF Achievement Certificate.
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
              className="rounded-xl border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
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
        <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-12 text-sm text-slate-400">
          Loading Skill Card...
        </div>
      }
    >
      <SkillCardContent />
    </Suspense>
  );
}
