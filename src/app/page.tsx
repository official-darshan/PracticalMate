import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckSquare,
  Code2,
  FileBadge2,
  History,
  Sparkles,
  Terminal,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import PracticeWorkspace from "@/components/PracticeWorkspace";

const LOOP_STEPS = [
  {
    step: "01",
    title: "Check your skills",
    description:
      "Pick the Python concepts you already know from a structured curriculum checklist.",
    icon: CheckSquare,
    accent: "from-indigo-500/20 to-indigo-500/5 text-indigo-300 border-indigo-400/25",
  },
  {
    step: "02",
    title: "Daily AI critical-thinking problem",
    description:
      "Receive one focused, real-world Python challenge tailored to your active skills.",
    icon: Code2,
    accent: "from-violet-500/20 to-violet-500/5 text-violet-300 border-violet-400/25",
  },
  {
    step: "03",
    title: "10-pt rubric & simple revision",
    description:
      "Get scored on Correctness, Efficiency, Readability, and Edge Cases—plus one new topic to learn next.",
    icon: Award,
    accent: "from-cyan-500/20 to-cyan-500/5 text-cyan-300 border-cyan-400/25",
  },
  {
    step: "04",
    title: "Live PDF Skill Card",
    description:
      "Every learned topic and solved problem updates your shareable PDF Skill Certificate.",
    icon: FileBadge2,
    accent: "from-emerald-500/20 to-emerald-500/5 text-emerald-300 border-emerald-400/25",
  },
];

async function HomeContent() {
  const user = await getCurrentUser();

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Ambient Gradient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />
      </div>

      {/* Top Navigation */}
      <header className="relative z-10 border-b border-white/10 bg-slate-950/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/25">
              <Terminal className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Pratical<span className="text-cyan-300">Mate</span>
            </span>
          </Link>

          {user ? (
            <nav className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Link
                href="/"
                className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Practice
              </Link>
              <Link
                href="/skills"
                className="rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Skills
              </Link>
              <Link
                href="/history"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                <History className="h-3.5 w-3.5" />
                History
              </Link>
              <Link
                href="/skill-card"
                className="rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Skill Card
              </Link>
              <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 sm:inline-block">
                {user.name}
              </span>
            </nav>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {user ? (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Welcome back,{" "}
                <span className="bg-gradient-to-r from-indigo-300 via-violet-200 to-cyan-300 bg-clip-text text-transparent">
                  {user.name}
                </span>
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Solve today&apos;s Python challenge, review your 10-point rubric,
                and unlock your next skill.
              </p>
            </div>
            <PracticeWorkspace />
          </div>
        ) : (
          <div className="space-y-16 py-6 sm:py-12">
            {/* Hero Section */}
            <section className="mx-auto max-w-3xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-200">
                <Sparkles className="h-3.5 w-3.5" />
                Daily AI-Powered Python Mastery
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
                Practice what you know.{" "}
                <span className="bg-gradient-to-r from-indigo-400 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                  Grow one skill a day.
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                PraticalMate turns your Python checklist into daily
                critical-thinking coding challenges, grades your code on a crisp
                10-point rubric, and builds your live PDF Skill Certificate.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition hover:brightness-110"
                >
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-xl transition hover:bg-white/10"
                >
                  Sign In
                </Link>
              </div>
            </section>

            {/* 4-Step Loop */}
            <section>
              <div className="mb-8 text-center">
                <h2 className="text-xl font-bold text-white sm:text-2xl">
                  The 4-Step PraticalMate Loop
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Focused, distraction-free daily practice that compounds.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {LOOP_STEPS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl transition hover:border-white/20 hover:bg-white/[0.07]"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-xl border bg-gradient-to-br ${item.accent}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-500">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="mt-4 text-base font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-slate-100" />
      }
    >
      <HomeContent />
    </Suspense>
  );
}
