
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  allResources,
  type ResourceType,
  type SearchResource,
} from "@/lib/resources";

type SemesterFilter = "all" | "sem1" | "sem2";
type TypeFilter = "all" | ResourceType;

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [semester, setSemester] = useState<SemesterFilter>("all");
  const [resourceType, setResourceType] = useState<TypeFilter>("all");

  const [firebaseResources, setFirebaseResources] = useState<SearchResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // Load published Firebase resources
  useEffect(() => {
    let active = true;

    async function loadResources() {
      try {
        const response = await fetch("/api/resources", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch resources");
        }

        const data: { resources?: SearchResource[] } =
          await response.json();

        if (active) {
          setFirebaseResources(
            Array.isArray(data.resources) ? data.resources : []
          );
          setLoadError(false);
        }
      } catch (error) {
        console.error("Unable to load Firebase resources:", error);

        if (active) {
          setLoadError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadResources();

    return () => {
      active = false;
    };
  }, []);

  // Combine existing resources and Firebase resources.
  // Firebase records replace matching IDs to prevent duplicates.
  const allSearchResources = useMemo(() => {
    const resourceMap = new Map<string, SearchResource>();

    allResources.forEach((resource) => {
      resourceMap.set(resource.id, resource);
    });

    firebaseResources.forEach((resource) => {
      resourceMap.set(resource.id, resource);
    });

    return Array.from(resourceMap.values());
  }, [firebaseResources]);

  // Search and apply filters
  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return allSearchResources.filter((resource) => {
      const matchesQuery =
        !normalizedQuery ||
        [
          resource.title,
          resource.subjectName,
          resource.subjectCode,
          resource.typeLabel,
          resource.branch,
          resource.semesterName,
          resource.year,
        ]
          .filter(Boolean)
          .some((value) =>
            value.toLowerCase().includes(normalizedQuery)
          );

      const matchesSemester =
        semester === "all" || resource.semester === semester;

      const matchesType =
        resourceType === "all" || resource.type === resourceType;

      return matchesQuery && matchesSemester && matchesType;
    });
  }, [allSearchResources, query, semester, resourceType]);

  const resetFilters = () => {
    setQuery("");
    setSemester("all");
    setResourceType("all");
  };

  const hasFilters =
    query.trim() !== "" || semester !== "all" || resourceType !== "all";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 transition-colors duration-300 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-6xl">

        {/* Page heading */}
        <section className="mb-9">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-teal-700 dark:text-teal-400">
            <span className="h-2 w-2 rounded-full bg-teal-500" />
            KUK TECH NOTES
            <span className="text-slate-400 dark:text-slate-600">/</span>
            Search
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white md:text-4xl">
                Find your study resources.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400 md:text-base">
                Everything you need for your KUK preparation, all in one place.
                Search notes, syllabus and previous year questions.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <svg className="h-5 w-5 text-teal-600 dark:text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {loading ? "Loading..." : `${filteredResources.length} resources found`}
            </div>
          </div>
        </section>

        {/* Search panel */}
        <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <label htmlFor="resource-search" className="mb-3 block text-sm font-bold text-slate-800 dark:text-slate-200">
            Search resources
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950">
            <svg className="h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" strokeLinecap="round" />
            </svg>

            <input
              id="resource-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search subject, subject code, notes, syllabus or PYQs..."
              className="min-w-0 flex-1 bg-transparent py-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white dark:placeholder:text-slate-500"
            />

            {query && (
              <button
                onClick={() => setQuery("")}
                className="rounded-lg px-3 py-2 text-xs font-bold text-teal-700 transition hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-slate-800"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filters */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="semester" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Semester
              </label>
              <select
                id="semester"
                value={semester}
                onChange={(event) => setSemester(event.target.value as SemesterFilter)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="all">All Semesters</option>
                <option value="sem1">Semester 1</option>
                <option value="sem2">Semester 2</option>
              </select>
            </div>

            <div>
              <label htmlFor="resourceType" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Resource type
              </label>
              <select
                id="resourceType"
                value={resourceType}
                onChange={(event) => setResourceType(event.target.value as TypeFilter)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <option value="all">All Resources</option>
                <option value="notes">Handwritten Notes</option>
                <option value="syllabus">Syllabus</option>
                <option value="pyqs">Previous Year Questions</option>
              </select>
            </div>
          </div>

          {hasFilters && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={resetFilters}
                className="text-sm font-semibold text-teal-700 transition hover:text-teal-900 dark:text-teal-400 dark:hover:text-teal-300"
              >
                Reset all filters ↗
              </button>
            </div>
          )}
        </section>

        {/* Results */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Search results
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Resources matching your search
              </p>
            </div>

            <span className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 dark:bg-teal-900/30 dark:text-teal-300">
              {filteredResources.length} FOUND
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-teal-100 border-t-teal-600 dark:border-slate-700 dark:border-t-teal-400" />
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                Loading resources...
              </p>
            </div>
          ) : filteredResources.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredResources.map((resource) => (
                <article
                  key={resource.id}
                  className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:hover:border-teal-900"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-extrabold tracking-wide text-teal-800 dark:bg-teal-900/40 dark:text-teal-300">
                      {resource.subjectCode}
                    </span>

                    <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {resource.typeLabel}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-teal-700 dark:text-white dark:group-hover:text-teal-400">
                    {resource.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {resource.semesterName} <span className="mx-1">·</span> {resource.branch}
                  </p>

                  <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-500/20 dark:bg-teal-600 dark:hover:bg-teal-500"
                    >
                      Open Resource
                      <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M7 17 17 7M7 7h10v10" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">
                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" strokeLinecap="round" />
                </svg>
              </div>

              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                No resources found
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                We couldn't find anything matching your search. Try another subject name, code or filter.
              </p>

              <button
                onClick={resetFilters}
                className="mt-6 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                Reset Filters
              </button>
            </div>
          )}

          {loadError && (
            <p className="mt-4 text-center text-xs text-amber-600 dark:text-amber-400">
              Some newly published resources may not be available right now. Existing resources are still searchable.
            </p>
          )}
        </section>

        <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
          KUK Tech Notes <span className="mx-1">·</span> Study smarter, prepare better.
        </footer>
      </div>
    </main>
  );
}
