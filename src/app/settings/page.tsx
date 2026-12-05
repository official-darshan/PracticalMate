"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Sun,
  Moon,
  Languages,
  CheckSquare,
  LogOut,
  LogIn,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { t, type Language } from "@/lib/i18n";

const WHATS_NEW_ITEMS = [
  {
    badge: "Design",
    title: "Light & Dark Modes",
    desc: "Pick crisp Light mode or easy-on-the-eyes Dark mode anytime in Settings.",
  },
  {
    badge: "Language",
    title: "English & हिन्दी Support",
    desc: "Switch between English and Hindi across your hub, progress, and profile.",
  },
  {
    badge: "Certificate",
    title: "Signed PDF Skill Card",
    desc: "Download your Python Skill Card with an official PraticalMate signature.",
  },
  {
    badge: "Mentor",
    title: "Your Coding Mentor",
    desc: "Ask quick Python questions right from your Home Hub whenever you need a hand.",
  },
];

export default function SettingsPage() {
  const router = useRouter();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [language, setLanguage] = useState<Language>("en");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then(async (res) => {
        if (!res.ok) {
          setIsAuthenticated(false);
          const isDark = document.documentElement.classList.contains("dark");
          setTheme(isDark ? "dark" : "light");
          const docLang = document.documentElement.lang === "hi" ? "hi" : "en";
          setLanguage(docLang);
          return;
        }
        setIsAuthenticated(true);
        const data = await res.json();
        if (data.theme === "dark" || data.theme === "light") {
          setTheme(data.theme);
          document.documentElement.classList.toggle("dark", data.theme === "dark");
        }
        if (data.language === "en" || data.language === "hi") {
          setLanguage(data.language);
        }
      })
      .catch(() => {
        setIsAuthenticated(false);
        const isDark = document.documentElement.classList.contains("dark");
        setTheme(isDark ? "dark" : "light");
        const docLang = document.documentElement.lang === "hi" ? "hi" : "en";
        setLanguage(docLang);
      });
  }, []);

  async function updateSettings(patch: {
    theme?: "light" | "dark";
    language?: Language;
  }) {
    setError(null);
    setSavedNotice(false);

    if (patch.theme) {
      setTheme(patch.theme);
      document.documentElement.classList.toggle("dark", patch.theme === "dark");
    }
    if (patch.language) {
      setLanguage(patch.language);
      document.documentElement.lang = patch.language;
    }

    if (!isAuthenticated) {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Failed to update settings.");
        return;
      }
      setSavedNotice(true);
      router.refresh();
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {t(language, "settingsTitle")}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {t(language, "settingsSubtitle")}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>{t(language, "settingsSaved")}</span>
        </div>
      )}

      {/* Theme Switcher */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {theme === "dark" ? (
              <Moon className="h-5 w-5 text-indigo-400" />
            ) : (
              <Sun className="h-5 w-5 text-amber-500" />
            )}
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              {t(language, "settingsTheme")}
            </h2>
          </div>
          {saving && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => updateSettings({ theme: "light" })}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
              theme === "light"
                ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-white"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
            }`}
          >
            <Sun className="h-4 w-4" />
            <span>{t(language, "settingsThemeLight")}</span>
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ theme: "dark" })}
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
              theme === "dark"
                ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-white"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
            }`}
          >
            <Moon className="h-4 w-4" />
            <span>{t(language, "settingsThemeDark")}</span>
          </button>
        </div>
      </section>

      {/* Language Switcher */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div className="mb-4 flex items-center gap-2.5">
          <Languages className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {t(language, "settingsLanguage")}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => updateSettings({ language: "en" })}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
              language === "en"
                ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-white"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
            }`}
          >
            {t(language, "settingsLangEnglish")}
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ language: "hi" })}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
              language === "hi"
                ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-xs dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-white"
                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:bg-white/[0.07]"
            }`}
          >
            {t(language, "settingsLangHindi")}
          </button>
        </div>
      </section>

      {/* Quick Link to Skills Checklist */}
      <Link
        href="/skills"
        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-indigo-300 dark:border-white/10 dark:bg-white/5 dark:hover:border-indigo-400/40"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
            <CheckSquare className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {t(language, "navSkills")}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t(language, "homeSkillsDesc")}
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-400" />
      </Link>

      {/* What's New */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              What&apos;s New
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Fresh updates to make your practice smoother
            </p>
          </div>
        </div>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {WHATS_NEW_ITEMS.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-slate-950/40"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                  {item.badge}
                </span>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {item.desc}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Auth Action */}
      {isAuthenticated !== null && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
          {isAuthenticated ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t(language, "navSignOut")}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sign out of your PraticalMate session on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
              >
                <LogOut className="h-4 w-4" />
                <span>{loggingOut ? "..." : t(language, "navSignOut")}</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Sign In
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Sign in to sync your theme, language, and coding progress.
                </p>
              </div>
              <Link
                href="/login"
                className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In</span>
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
