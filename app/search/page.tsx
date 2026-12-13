
"use client";

import { useMemo, useState } from "react";
import {
  searchResources,
  type ResourceType,
} from "@/lib/resources";

type SemesterFilter = "all" | "sem1" | "sem2";
type TypeFilter = "all" | ResourceType;

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [semester, setSemester] = useState<SemesterFilter>("all");
  const [resourceType, setResourceType] = useState<TypeFilter>("all");

  const filteredResources = useMemo(() => {
    return searchResources(query).filter((resource) => {
      const matchesSemester =
        semester === "all" || resource.semester === semester;

      const matchesType =
        resourceType === "all" || resource.type === resourceType;

      return matchesSemester && matchesType;
    });
  }, [query, semester, resourceType]);

  const resetFilters = () => {
    setQuery("");
    setSemester("all");
    setResourceType("all");
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-5xl">

        {/* Heading */}
        <div className="mb-8 text-center">
          <span className="mb-3 inline-block rounded-full bg-teal-100 px-4 py-1 text-sm font-semibold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
            KUK Tech Notes
          </span>

          <h1 className="text-3xl font-bold text-slate-900 dark:text-white md:text-4xl">
            Find Your Study Resources
          </h1>

          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Search notes, syllabus and previous year questions.
          </p>
        </div>

        {/* Search Input */}
        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3 px-2">
            <svg
              className="h-6 w-6 shrink-0 text-teal-600 dark:text-teal-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="7" strokeWidth="2" />
              <path
                d="m16 16 4 4"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search subject, code, notes, syllabus or PYQs..."
              className="w-full bg-transparent py-3 text-base text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
            />

            {query && (
              <button
                onClick={() => setQuery("")}
                className="rounded-lg px-3 py-2 text-sm font-medium text-teal-700 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-slate-800"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="semester"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Filter by semester
            </label>

            <select
              id="semester"
              value={semester}
              onChange={(event) =>
                setSemester(event.target.value as SemesterFilter)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:ring-teal-900"
            >
              <option value="all">All Semesters</option>
              <option value="sem1">Semester 1</option>
              <option value="sem2">Semester 2</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="resourceType"
              className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
            >
              Filter by resource type
            </label>

            <select
              id="resourceType"
              value={resourceType}
              onChange={(event) =>
                setResourceType(event.target.value as TypeFilter)
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-700 outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:ring-teal-900"
            >
              <option value="all">All Resources</option>
              <option value="notes">Handwritten Notes</option>
              <option value="syllabus">Syllabus</option>
              <option value="pyqs">Previous Year Questions</option>
            </select>
          </div>
        </div>

        {/* Results heading */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">
            Search Results
          </h2>

          <span className="rounded-full bg-teal-100 px-3 py-1 text-sm font-semibold text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
            {filteredResources.length} found
          </span>
        </div>

        {/* Resource cards */}
        {filteredResources.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredResources.map((resource) => (
              <article
                key={resource.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <span className="rounded-lg bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-900/40 dark:text-teal-300">
                    {resource.subjectCode}
                  </span>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {resource.typeLabel}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {resource.title}
                </h3>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {resource.semesterName} · {resource.branch}
                </p>

                <a
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                >
                  Open Resource
                  <span aria-hidden="true">↗</span>
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-3 text-4xl">🔎</div>

            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              No resources found
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Try another subject name, subject code or filter.
            </p>

            <button
              onClick={resetFilters}
              className="mt-5 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
            >
              Reset Filters
            </button>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
          KUK Tech Notes · Study smarter, prepare better.
        </p>
      </div>
    </main>
  );
}
