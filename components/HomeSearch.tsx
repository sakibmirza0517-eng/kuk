
"use client";

import { useMemo, useState } from "react";
import { allResources } from "@/lib/resources";

export default function HomeSearch() {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return [];

    return allResources.filter((resource) => {
      const searchableText = [
        resource.title,
        resource.typeLabel,
        resource.subjectName,
        resource.subjectCode,
        resource.semesterName,
        resource.branch,
        resource.year,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return q.split(/\s+/).every((word) =>
        searchableText.includes(word)
      );
    });
  }, [query]);

  return (
    <section className="w-full max-w-3xl mx-auto px-4 py-8">
      <div className="relative">
        <div className="flex items-center gap-3 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg px-5 py-3 focus-within:ring-2 focus-within:ring-purple-500">
          <svg
            className="w-6 h-6 text-slate-400 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <circle cx="11" cy="11" r="7" strokeWidth="2" />
            <path
              d="m20 20-4-4"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, PYQs, syllabus, subjects..."
            className="w-full bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-400 text-base"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-xl"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {query.trim() && (
        <div className="mt-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-700">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {results.length} results found
            </p>
          </div>

          {results.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.slice(0, 8).map((resource, index) => (
                <a
                  key={`${resource.title}-${index}`}
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-5 py-4 hover:bg-purple-50 dark:hover:bg-slate-800 transition"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {resource.title}
                  </p>

                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {resource.subjectName} · {resource.typeLabel} ·{" "}
                    {resource.semesterName}
                  </p>

                  <p className="mt-2 text-xs font-medium text-purple-600 dark:text-purple-400">
                    Open resource →
                  </p>
                </a>
              ))}
            </div>
          ) : (
            <div className="px-5 py-8 text-center">
              <p className="font-semibold text-slate-700 dark:text-white">
                No resources found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Try another subject or keyword.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
