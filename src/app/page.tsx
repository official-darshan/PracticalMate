import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckSquare,
  Code2,
  FileBadge2,
  Sparkles,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import HomeHub from "@/components/HomeHub";
import WelcomeModal from "@/components/WelcomeModal";

const LOOP_STEPS = [
  {
    step: "01",
    title: "Check your skills",
    description:
      "Pick the Python concepts you already know from a structured curriculum checklist.",
    icon: CheckSquare,
    accent:
      "border-indigo-200 bg-indigo-50 text-indigo-600 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  {
    step: "02",
    title: "One thoughtful daily problem",
    description:
      "Get one practical Python challenge matched to the concepts you already know.",
    icon: Code2,
    accent:
      "border-violet-200 bg-violet-50 text-violet-600 dark:border-violet-400/25 dark:bg-violet-500/15 dark:text-violet-300",
  },
  {
    step: "03",
    title: "Clear feedback & quick notes",
    description:
      "See how your code scores on logic, speed, readability, and edge cases—plus one small topic to learn next.",
    icon: Award,
    accent:
      "border-cyan-200 bg-cyan-50 text-cyan-600 dark:border-cyan-400/25 dark:bg-cyan-500/15 dark:text-cyan-300",
  },
  {
    step: "04",
    title: "Live PDF Skill Card",
    description:
      "Every learned topic and solved problem updates your shareable PDF Skill Certificate.",
    icon: FileBadge2,
    accent:
      "border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-400/25 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
];

async function HomeContent() {
  const user = await getCurrentUser();

  if (user) {
    if (!user.profileCompleted || !user.skillsCompleted) {
      redirect("/onboarding");
    }

    return (
      <>
        {!user.hasSeenWelcome && (
          <WelcomeModal userName={user.name} language={user.language} />
        )}
        <HomeHub user={user} />
      </>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-16">
        {/* Hero Section */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300 bg-cyan-50 px-3.5 py-1 text-xs font-semibold text-cyan-700 dark:border-cyan-400/25 dark:bg-cyan-500/10 dark:text-cyan-200">
            <Sparkles className="h-3.5 w-3.5" />
            Learn Python by Doing, One Day at a Time
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
            Practice what you know.{" "}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-300 dark:to-cyan-300">
              Grow one skill a day.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            PraticalMate turns your Python checklist into a calm daily
            habit—one practical problem a day, friendly feedback on your code,
            and a live Skill Card that grows with you.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-white dark:backdrop-blur-xl dark:hover:bg-white/10"
            >
              Sign In
            </Link>
          </div>
        </section>

        {/* 4-Step Loop */}
        <section>
          <div className="mb-8 text-center">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
              The 4-Step PraticalMate Loop
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Small, steady steps that actually stick.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {LOOP_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl dark:hover:border-white/20 dark:hover:bg-white/[0.07]"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-64 animate-pulse rounded-3xl bg-slate-200/70 dark:bg-white/5" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
