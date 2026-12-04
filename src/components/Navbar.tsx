"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Home,
  TrendingUp,
  Award,
  User as UserIcon,
  Settings,
  LogOut,
  LogIn,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { t, type Language } from "@/lib/i18n";
import Logo from "@/components/Logo";

interface NavbarProps {
  initialUser: SessionUser | null;
}

export default function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [prevInitialUser, setPrevInitialUser] = useState<SessionUser | null>(
    initialUser
  );
  const [loggingOut, setLoggingOut] = useState(false);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  if (initialUser !== prevInitialUser) {
    setPrevInitialUser(initialUser);
    setUser(initialUser);
    setFailedAvatarUrl(null);
  }

  const lang: Language = user?.language === "hi" ? "hi" : "en";

  useEffect(() => {
    if (!user) return;
    document.documentElement.classList.toggle("dark", user.theme === "dark");
    document.documentElement.lang = user.language === "hi" ? "hi" : "en";
  }, [user]);

  const mainNavItems = [
    { href: "/", label: t(lang, "navHome"), mobileLabel: t(lang, "navHome"), icon: Home },
    {
      href: "/progress",
      label: t(lang, "navCourseProgress"),
      mobileLabel: lang === "hi" ? "प्रगति" : "Progress",
      icon: TrendingUp,
    },
    {
      href: "/skill-card",
      label: t(lang, "navSkillCard"),
      mobileLabel: t(lang, "navSkillCard"),
      icon: Award,
    },
    {
      href: "/profile",
      label: t(lang, "navProfile"),
      mobileLabel: t(lang, "navProfile"),
      icon: UserIcon,
    },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg"
          >
            <Logo size="md" />
          </Link>

          {/* Desktop 5-Item Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-white/[0.04]"
          >
            {mainNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    active
                      ? "bg-white text-indigo-600 shadow-sm border border-slate-200 dark:bg-indigo-500/20 dark:text-white dark:border-indigo-400/30"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/[0.06]"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? "text-indigo-600 dark:text-cyan-300"
                        : "text-slate-400 dark:text-slate-400"
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* 5th Desktop Nav Item: Settings Icon */}
            <Link
              href="/settings"
              aria-label={t(lang, "navSettings")}
              title={t(lang, "navSettings")}
              className={`flex items-center justify-center rounded-full p-2 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive("/settings")
                  ? "bg-white text-indigo-600 shadow-sm border border-slate-200 dark:bg-indigo-500/20 dark:text-white dark:border-indigo-400/30"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/[0.06]"
              }`}
            >
              <Settings
                className={`h-4 w-4 ${
                  isActive("/settings")
                    ? "text-indigo-600 dark:text-cyan-300"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              />
            </Link>
          </nav>

          {/* Desktop Auth Controls */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/profile"
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-2xs transition-colors hover:border-indigo-300 dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20"
                >
                  {user.avatarUrl && failedAvatarUrl !== user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      onError={() => setFailedAvatarUrl(user.avatarUrl)}
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-xs font-semibold text-white">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[130px] truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                    {user.name}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-rose-400/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-200"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{loggingOut ? "..." : t(lang, "navSignOut")}</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/[0.06]"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center rounded-lg bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-all hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Top Bar Right: Settings Icon (+ Sign In if guest) */}
          <div className="flex md:hidden items-center gap-2">
            {!user && (
              <Link
                href="/login"
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </Link>
            )}
            <Link
              href="/settings"
              aria-label={t(lang, "navSettings")}
              className={`inline-flex items-center justify-center rounded-lg border p-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                isActive("/settings")
                  ? "border-indigo-300 bg-indigo-50 text-indigo-600 dark:border-indigo-400/40 dark:bg-indigo-500/20 dark:text-cyan-300"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
              }`}
            >
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 inset-x-0 z-50 md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-lg dark:border-white/10 dark:bg-slate-950/95 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 h-16">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "text-indigo-600 dark:text-cyan-300"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${
                    active ? "stroke-[2.25]" : "stroke-[1.75]"
                  }`}
                />
                <span className="truncate max-w-[72px]">{item.mobileLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
