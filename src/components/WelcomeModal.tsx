"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Bot,
  CheckCircle2,
  Code2,
  FileBadge2,
  Sparkles,
  X,
} from "lucide-react";

interface WelcomeModalProps {
  userName: string;
  language?: string;
}

export default function WelcomeModal({
  userName,
  language = "en",
}: WelcomeModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const isHindi = language === "hi";

  async function handleDismiss() {
    if (saving) return;
    setSaving(true);
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hasSeenWelcome: true }),
      });
    } catch {
      // Non-blocking: close modal even if network request fails
    } finally {
      setOpen(false);
      setSaving(false);
      router.refresh();
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={handleDismiss}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-slate-900 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close welcome dialog"
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200">
          <Sparkles className="h-3.5 w-3.5" />
          {isHindi ? "आप तैयार हैं!" : "You're All Set!"}
        </div>

        <h2
          id="welcome-modal-title"
          className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
        >
          {isHindi
            ? `नमस्ते ${userName}, आपका स्वागत है!`
            : `Hey ${userName}, glad you're here!`}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {isHindi
            ? "PraticalMate आपका दैनिक Python अभ्यास साथी है—ताकि आप बिना किसी दबाव के हर दिन थोड़ा-थोड़ा सीख सकें। यहाँ आपकी शुरुआत कैसे होगी:"
            : "PraticalMate is your daily coding partner—built to help you practice a little every day without the overwhelm. Here's how we'll learn together:"}
        </p>

        <div className="mt-5 space-y-3">
          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/5">
            <Code2 className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {isHindi ? "आज की Python पहेली" : "Today's Coding Puzzle"}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isHindi
                  ? "आपके चुने हुए Python विषयों के आधार पर हर दिन एक छोटी और काम की समस्या।"
                  : "One bite-sized problem each day, picked around the Python topics you already know."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/5">
            <Award className="mt-0.5 h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {isHindi ? "मददगार फीडबैक और मेंटर" : "Thoughtful Feedback & Mentor"}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isHindi
                  ? "तर्क, गति, पठनीयता और एज केस पर स्पष्ट 10-पॉइंट फीडबैक—और जब भी अटकें, कोडिंग मेंटर से पूछें।"
                  : "Clear 10-point feedback on logic, speed, style, and edge cases—plus a mentor whenever you're stuck."}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-white/10 dark:bg-white/5">
            <FileBadge2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {isHindi ? "आपका लाइव स्किल कार्ड" : "Your Live Skill Card"}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {isHindi
                  ? "अपनी प्रगति देखें और जब चाहें अपना सत्यापित PDF स्किल कार्ड डाउनलोड करें।"
                  : "Track your progress and download a verified PDF Skill Card whenever you want to share it."}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Bot className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            {isHindi ? "आपका कोडिंग मेंटर मदद के लिए तैयार है" : "Your Coding Mentor is here to help"}
          </span>

          <button
            type="button"
            onClick={handleDismiss}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isHindi ? "चलिए शुरू करते हैं!" : "Start Learning"}
          </button>
        </div>
      </div>
    </div>
  );
}
