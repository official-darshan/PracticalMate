import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import PracticeWorkspace from "@/components/PracticeWorkspace";

async function PracticeContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-cyan-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Daily Practice
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Take your time with today&apos;s challenge, get friendly feedback on
          your code, and pick up a new skill.
        </p>
      </div>

      <PracticeWorkspace />
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-12 text-sm text-slate-500 dark:text-slate-400">
          Loading Daily Practice...
        </div>
      }
    >
      <PracticeContent />
    </Suspense>
  );
}
