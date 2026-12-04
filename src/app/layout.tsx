import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "PraticalMate — Daily Coding Practice & Skill Mastery",
  description:
    "Track your programming skills, practice daily AI-tailored coding challenges, and earn your shareable Skill Card.",
};

async function NavbarWithUser() {
  const user = await getCurrentUser();
  return <Navbar initialUser={user} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="aurora-bg relative min-h-full flex flex-col text-slate-100 selection:bg-indigo-500/30 selection:text-indigo-100">
        {/* Ambient decorative glow orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden z-0"
        >
          <div className="absolute -top-40 -left-32 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />
          <div className="absolute top-1/4 -right-32 h-96 w-96 rounded-full bg-violet-600/15 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>

        <Suspense fallback={<Navbar initialUser={null} />}>
          <NavbarWithUser />
        </Suspense>

        <main className="relative z-10 flex-1 w-full">{children}</main>
      </body>
    </html>
  );
}
