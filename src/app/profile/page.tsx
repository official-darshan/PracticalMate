import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { t, type Language } from "@/lib/i18n";
import ProfileForm from "@/components/ProfileForm";

async function ProfileContent() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
      gender: true,
      phone: true,
      accountType: true,
      country: true,
      state: true,
      city: true,
      address: true,
      companyName: true,
    },
  });

  if (!user) {
    redirect("/login");
  }

  const lang: Language = sessionUser.language === "hi" ? "hi" : "en";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {t(lang, "profileTitle")}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t(lang, "profileSubtitle")}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-white/5">
        <ProfileForm initialUser={user} language={lang} />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4 py-12 text-sm text-slate-500 dark:text-slate-400">
          Loading Profile...
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
