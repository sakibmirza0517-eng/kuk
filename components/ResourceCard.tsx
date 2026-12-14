
"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { SearchResource } from "@/lib/resources";

function ResourceIcon({ type }: { type: SearchResource["type"] }) {
  const common =
    "h-7 w-7 transition-transform duration-300 group-hover:scale-110";

  if (type === "notes") {
    return (
      <svg
        className={common}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v5h5M8 12h8M8 16h8" />
      </svg>
    );
  }

  if (type === "syllabus") {
    return (
      <svg
        className={common}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="m8 9 1.5 1.5L12 8M14 9h3M8 15l1.5 1.5L12 14M14 15h3" />
      </svg>
    );
  }

  return (
    <svg
      className={common}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 3h12a2 2 0 0 1 2 2v16l-8-4-8 4V5a2 2 0 0 1 2-2Z" />
      <path d="M8 8h8M8 11h8" />
    </svg>
  );
}

const visualStyles = {
  notes: {
    label: "STUDY NOTES",
    iconBg:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
    badge:
      "bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300",
    accent:
      "hover:border-blue-300 dark:hover:border-blue-800",
  },
  syllabus: {
    label: "SYLLABUS",
    iconBg:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    badge:
      "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
    accent:
      "hover:border-emerald-300 dark:hover:border-emerald-800",
  },
  pyqs: {
    label: "PREVIOUS PAPERS",
    iconBg:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
    badge:
      "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    accent:
      "hover:border-amber-300 dark:hover:border-amber-800",
  },
};

export default function ResourceCard({
  resource,
}: {
  resource: SearchResource;
}) {
  const visual = visualStyles[resource.type];
  const { user, loading } = useAuth();
  const router = useRouter();

  const loginUrl = `/login?resourceId=${encodeURIComponent(resource.id)}`;

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (loading) {
      event.preventDefault();
      return;
    }

    if (!user) {
      event.preventDefault();
      router.push(loginUrl);
    }
  }

  return (
    <a
      href={user ? resource.url : loginUrl}
      target={user ? "_blank" : undefined}
      rel={user ? "noopener noreferrer" : undefined}
      onClick={handleClick}
      aria-label={`${resource.subjectName}: ${resource.title}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 ${visual.accent}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 pt-5">
        <span
          className={`rounded-lg px-3 py-1.5 text-[10px] font-extrabold tracking-wider ${visual.badge}`}
        >
          {visual.label}
        </span>

        <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
          {resource.subjectCode}
        </span>
      </div>

      {/* Main content */}
      <div className="flex flex-1 items-start gap-4 px-5 py-5">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${visual.iconBg}`}
        >
          <ResourceIcon type={resource.type} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold leading-snug text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-400">
            {resource.subjectName}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-5 text-slate-500 dark:text-slate-400">
            {resource.title}
          </p>

          <span className="mt-3 inline-flex rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {resource.semesterName}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 dark:border-slate-800">
        <span className="text-xs font-semibold text-slate-500 transition-colors group-hover:text-teal-700 dark:text-slate-400 dark:group-hover:text-teal-400">
          {loading
            ? "Checking login..."
            : user
              ? "Open resource"
              : "Login to access"}
        </span>

        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-lg text-white transition-all duration-200 group-hover:translate-x-0.5 group-hover:bg-teal-800 dark:bg-teal-600 dark:group-hover:bg-teal-500">
          {user ? "↗" : "→"}
        </span>
      </div>
    </a>
  );
}
