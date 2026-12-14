
"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");

    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    const isDark =
      savedTheme === "dark"
        ? true
        : savedTheme === "light"
          ? false
          : prefersDark;

    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = () => {
    const next = !(dark ?? document.documentElement.classList.contains("dark"));

    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={dark === null}
      aria-label={
        dark === null
          ? "Loading theme"
          : dark
            ? "Switch to light mode"
            : "Switch to dark mode"
      }
      aria-pressed={dark ?? false}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition-all duration-200 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 disabled:cursor-wait dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:border-teal-700 dark:hover:bg-slate-800 dark:hover:text-amber-200"
    >
      <span className="sr-only">Toggle colour theme</span>

      {dark === null ? (
        <span className="h-5 w-5 animate-pulse rounded-full bg-slate-200 dark:bg-slate-700" />
      ) : dark ? (
        <svg
          className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
        </svg>
      ) : (
        <svg
          className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z" />
        </svg>
      )}
    </button>
  );
}
