"use client";

import { useId } from "react";

interface LogoProps {
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { svg: "h-6 w-8", text: "text-base" },
  md: { svg: "h-7 w-10", text: "text-lg" },
  lg: { svg: "h-9 w-12", text: "text-2xl" },
} as const;

export default function Logo({
  showWordmark = true,
  size = "md",
  className = "",
}: LogoProps) {
  const gradientId = useId();
  const dimensions = SIZE_MAP[size];

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 44 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${dimensions.svg} shrink-0`}
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="2"
            y1="14"
            x2="42"
            y2="14"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        {/* Continuous code-loops infinity-brackets motif (< > forming a smooth loop) */}
        <path
          d="M14.5 6.5L5.5 14L14.5 21.5C17.2 23.7 20.1 19.6 22 14C23.9 8.4 26.8 4.3 29.5 6.5L38.5 14L29.5 21.5C26.8 23.7 23.9 19.6 22 14C20.1 8.4 17.2 4.3 14.5 6.5Z"
          stroke={`url(#${gradientId})`}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {showWordmark && (
        <span
          className={`${dimensions.text} font-bold tracking-tight text-slate-900 dark:text-white`}
        >
          Pratical
          <span className="bg-gradient-to-r from-indigo-600 to-cyan-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-cyan-300">
            Mate
          </span>
        </span>
      )}
    </span>
  );
}
