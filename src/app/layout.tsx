import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "PraticalMate — Daily Coding Practice & Skill Mastery",
  description:
    "Track your Python skills, solve one thoughtful coding challenge a day, and build your verified Skill Card.",
};

async function NavbarLoader() {
  const user = await getCurrentUser();
  return <Navbar initialUser={user} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="bg-grid-3d relative min-h-full flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 selection:bg-indigo-500/20 selection:text-indigo-900 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-100 transition-colors duration-200">
        <Suspense fallback={<Navbar initialUser={null} />}>
          <NavbarLoader />
        </Suspense>

        <main className="relative z-10 flex-1 w-full overflow-x-hidden pb-24 md:pb-8">
          {children}
        </main>
      </body>
    </html>
  );
}
