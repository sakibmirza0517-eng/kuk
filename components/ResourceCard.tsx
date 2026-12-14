
"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { SearchResource } from "@/lib/resources";

function ResourceIcon({ type }: { type: SearchResource["type"] }) {
  const common = "h-10 w-10";

  if (type === "notes") {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v5h5M8 12h8M8 16h8" />
      </svg>
    );
  }

  if (type === "syllabus") {
    return (
      <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="m8 9 1.5 1.5L12 8M14 9h3M8 15l1.5 1.5L12 14M14 15h3" />
      </svg>
    );
  }

  return (
    <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 3h12a2 2 0 0 1 2 2v16l-8-4-8 4V5a2 2 0 0 1 2-2Z" />
      <path d="M8 8h8M8 11h8" />
    </svg>
  );
}

const visualStyles = {
  notes: {
    label: "STUDY NOTES",
    iconBg: "bg-blue-50 text-[#17477f] dark:bg-blue-950 dark:text-blue-300",
    badge: "bg-[#17477f]",
  },
  syllabus: {
    label: "SYLLABUS",
    iconBg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    badge: "bg-[#24734d]",
  },
  pyqs: {
    label: "PREVIOUS PAPERS",
    iconBg: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    badge: "bg-[#a36b12]",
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
    // Logged-in users follow the original Google Drive link.
  }

  return (
    <a
      href={user ? resource.url : loginUrl}
      target={user ? "_blank" : undefined}
      rel={user ? "noopener noreferrer" : undefined}
      onClick={handleClick}
      className="group flex h-full flex-col border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#d6a52e] hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-700">
        <span className={`px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-white ${visual.badge}`}>
          {visual.label}
        </span>
        <span className="text-xs font-bold text-slate-400">
          {resource.subjectCode}
        </span>
      </div>

      <div className="flex flex-1 items-center gap-4 p-5">
        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl ${visual.iconBg}`}>
          <ResourceIcon type={resource.type} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-[#17365f] transition group-hover:text-[#a36b12] dark:text-white">
            {resource.subjectName}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {resource.title}
          </p>
          <span className="mt-2 inline-block rounded bg-[#fff3d2] px-2 py-1 text-[10px] font-bold text-[#79500b] dark:bg-amber-950 dark:text-amber-300">
            {resource.semesterName}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 dark:border-slate-700">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          {loading ? "Checking login..." : user ? "Open resource" : "Login to access"}
        </span>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#123b73] text-lg text-white transition group-hover:bg-[#f2b632] group-hover:text-[#09234b]">
          {user ? "↗" : "→"}
        </span>
      </div>
    </a>
  );
}
