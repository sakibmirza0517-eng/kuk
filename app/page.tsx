
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  allResources,
  subjectsData,
  type ResourceType,
} from "@/lib/resources";
import ResourceCard from "@/components/ResourceCard";
import ReviewsSection from "@/components/ReviewsSection";

type SemesterFilter = "all" | "sem1" | "sem2";
type TypeFilter = "all" | ResourceType;

const allSubjects = Object.values(subjectsData).flat();
const featuredSubjects = allSubjects.slice(0, 4);

const categories: {
  type: ResourceType;
  title: string;
  description: string;
  symbol: string;
}[] = [
  {
    type: "notes",
    title: "Study Notes",
    description: "Organised subject-wise notes for your preparation.",
    symbol: "▤",
  },
  {
    type: "syllabus",
    title: "University Syllabus",
    description: "Check your syllabus and plan your semester.",
    symbol: "☷",
  },
  {
    type: "pyqs",
    title: "Previous Year Papers",
    description: "Practice with previous university question papers.",
    symbol: "▧",
  },
];

const aliases: Record<string, string[]> = {
  MAS101: [
    "math",
    "maths",
    "mathematics",
    "math 1",
    "math-1",
    "math1",
    "calculus",
    "algebra",
  ],
  MAS201: [
    "math",
    "maths",
    "mathematics",
    "math 2",
    "math-2",
    "math2",
    "calculus",
    "algebra",
  ],
  CSE101: [
    "python",
    "programming",
    "coding",
    "pps",
    "computer programming",
  ],
  SP101: ["physics", "engineering physics", "semiconductor"],
  BEE101: [
    "electrical",
    "beee",
    "basic electrical",
    "electrical engineering",
  ],
  CHE101: ["chemistry", "engineering chemistry"],
  BIO101: ["biology", "engineering biology"],
  ENG101: ["english", "communication skills"],
  HUM101: ["uhv", "human values", "universal human values"],
  MEC101: ["drawing", "engineering drawing", "graphics", "egd"],
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function matchesSearch(
  resource: (typeof allResources)[number],
  query: string
) {
  if (!query.trim()) return true;

  const q = normalize(query);

  const fields = normalize(
    [
      resource.title,
      resource.subjectName,
      resource.subjectCode,
      resource.typeLabel,
      resource.semesterName,
      resource.branch,
      resource.year,
    ].join(" ")
  );

  if (fields.includes(q)) return true;

  const code = resource.subjectCode.toUpperCase();
  const relatedAliases = aliases[code] ?? [];

  if (relatedAliases.some((alias) => normalize(alias) === q)) {
    return true;
  }

  if (
    ["math", "maths", "mathematics"].includes(q) &&
    ["MAS101", "MAS201"].includes(code)
  ) {
    return true;
  }

  const words = q.split(" ").filter(Boolean);

  return words.every((word) => fields.includes(word));
}

function CategoryIcon({ type }: { type: ResourceType }) {
  if (type === "notes") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-8 w-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v5h5M8 12h8M8 16h8" />
      </svg>
    );
  }

  if (type === "syllabus") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-8 w-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="m8 9 1.5 1.5L12 8M14 9h3M8 15l1.5 1.5L12 14M14 15h3" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      className="h-8 w-8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M6 3h12a2 2 0 0 1 2 2v16l-8-4-8 4V5a2 2 0 0 1 2-2Z" />
      <path d="M8 8h8M8 11h8" />
    </svg>
  );
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [semesterFilter, setSemesterFilter] =
    useState<SemesterFilter>("all");
  const [searchSubmitted, setSearchSubmitted] = useState(false);
  const [showAllSubjects, setShowAllSubjects] = useState(false);

  const filteredResources = useMemo(() => {
    return allResources.filter((resource) => {
      const matchesType =
        typeFilter === "all" || resource.type === typeFilter;

      const matchesSemester =
        semesterFilter === "all" ||
        resource.semester === semesterFilter;

      return (
        matchesType &&
        matchesSemester &&
        matchesSearch(resource, query)
      );
    });
  }, [query, typeFilter, semesterFilter]);

  const showResults =
    searchSubmitted ||
    query.trim().length > 0 ||
    typeFilter !== "all" ||
    semesterFilter !== "all";

  const displayedSubjects = showAllSubjects
    ? allSubjects
    : featuredSubjects;

  const visibleResources =
    showResults || showAllSubjects
      ? filteredResources
      : filteredResources.filter((resource) =>
          featuredSubjects.some(
            (subject) => subject.id === resource.subjectId
          )
        );

  function scrollToResults() {
    setSearchSubmitted(true);

    document.getElementById("resource-results")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function clearFilters() {
    setQuery("");
    setTypeFilter("all");
    setSemesterFilter("all");
    setSearchSubmitted(false);
    setShowAllSubjects(false);
  }

  function chooseCategory(type: ResourceType) {
    setTypeFilter(type);
    setSemesterFilter("all");
    setQuery("");
    setSearchSubmitted(true);

    setTimeout(() => {
      document.getElementById("resource-results")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  }

  function chooseSubject(subjectName: string) {
    setQuery(subjectName);
    setTypeFilter("all");
    setSemesterFilter("all");
    setSearchSubmitted(true);

    setTimeout(() => {
      document.getElementById("resource-results")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  }

  function chooseSemester(semester: SemesterFilter) {
    setSemesterFilter(semester);
    setTypeFilter("all");
    setQuery("");
    setSearchSubmitted(true);

    setTimeout(() => {
      document.getElementById("resource-results")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
  }

  return (
    <main className="min-h-screen bg-[#f2f3f5] text-slate-800 dark:bg-[#101923] dark:text-slate-100">
      {/* Hero */}
      <section className="relative min-h-[420px] overflow-hidden bg-[#123b73]">
        <img
          src="/college-campus.webp"
          alt="College campus"
          className="absolute inset-0 h-full w-full object-cover object-center md:object-[center_75%]"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#071b38]/90 via-[#092b55]/70 to-[#092b55]/25" />

        <div className="relative mx-auto grid min-h-[420px] max-w-7xl items-center gap-8 px-4 py-10 md:grid-cols-[minmax(0,1fr)_390px] md:px-6">
          <div className="max-w-2xl text-white">
            <p className="mb-4 inline-block border border-white/40 bg-white/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em]">
              Your Academic Resource Centre
            </p>

            <h1 className="text-4xl font-black leading-[1.08] sm:text-5xl md:text-6xl">
              Your studies.
              <span className="block text-[#ffc43d]">
                One destination.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-blue-50 sm:text-base">
              Access university notes, syllabus and previous year question
              papers — organised subject-wise for KUK students.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#find-material"
                className="bg-[#f8bd35] px-6 py-3 text-xs font-extrabold uppercase text-[#09234b] shadow-lg hover:bg-[#ffd36c]"
              >
                Find Study Material
              </a>

              <Link
                href="/cse"
                className="border border-white/70 bg-white/10 px-6 py-3 text-xs font-bold uppercase text-white hover:bg-white hover:text-[#123b73]"
              >
                Explore CSE
              </Link>
            </div>
          </div>

          {/* Search panel */}
          <div
            id="find-material"
            className="w-full bg-white p-5 shadow-2xl sm:p-7 dark:bg-slate-950"
          >
            <div className="mb-5 border-b-4 border-[#f8bd35] pb-3">
              <h2 className="text-center text-xl font-black uppercase text-[#123b73] dark:text-white">
                Find Your Study Material
              </h2>

              <p className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
                Search by subject, code or resource type
              </p>
            </div>

            <label className="mb-2 block text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
              Search subject or keyword
            </label>

            <div className="flex border border-slate-300 bg-white focus-within:border-[#17477f] dark:border-slate-700 dark:bg-slate-900">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") scrollToResults();
                }}
                placeholder="e.g. Python, Math-1, Physics..."
                className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-slate-800 outline-none dark:text-white"
              />

              <span className="flex items-center px-3 text-[#123b73] dark:text-blue-300">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 5 5" />
                </svg>
              </span>
            </div>

            <label className="mb-2 mt-4 block text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
              Select semester
            </label>

            <select
              value={semesterFilter}
              onChange={(event) =>
                setSemesterFilter(event.target.value as SemesterFilter)
              }
              className="w-full border border-slate-300 bg-white px-3 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">All Semesters</option>
              <option value="sem1">Semester 1</option>
              <option value="sem2">Semester 2</option>
            </select>

            <label className="mb-2 mt-4 block text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
              Select resource
            </label>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as TypeFilter)
              }
              className="w-full border border-slate-300 bg-white px-3 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="all">All Resources</option>
              <option value="notes">Study Notes</option>
              <option value="syllabus">Syllabus</option>
              <option value="pyqs">Previous Year Papers</option>
            </select>

            <button
              onClick={scrollToResults}
              className="mt-5 w-full bg-[#f8bd35] px-5 py-3 text-sm font-extrabold text-[#09234b] hover:bg-[#ffd36c]"
            >
              Find Resources
            </button>

            <p className="mt-3 text-center text-[10px] text-slate-400">
              Quick search: Python • Mathematics • Physics • Electrical
            </p>
          </div>
        </div>
      </section>

      {/* Resource categories */}
      <section className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
        <div className="flex items-center justify-between bg-[#f8bd35] px-5 py-3 shadow-sm">
          <h2 className="text-base font-black uppercase tracking-wide text-[#17365f]">
            Student Resources
          </h2>

          <span className="text-xl font-bold text-[#9b6a0a]">›</span>
        </div>

        <div className="grid gap-4 border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:grid-cols-3">
          {categories.map((item) => (
            <button
              key={item.type}
              onClick={() => chooseCategory(item.type)}
              className="group flex items-center gap-4 border border-slate-200 bg-[#fafbfc] p-5 text-left transition hover:border-[#d6a52e] hover:bg-[#fff9e9] dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#eaf0f8] text-[#123b73] transition group-hover:bg-[#123b73] group-hover:text-white dark:bg-slate-700 dark:text-blue-300">
                <CategoryIcon type={item.type} />
              </div>

              <div>
                <h3 className="font-extrabold text-[#17365f] dark:text-white">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>

                <span className="mt-2 inline-block text-xs font-extrabold text-[#a36b12]">
                  Explore resources →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Browse Subjects */}
      <section className="mx-auto max-w-7xl px-4 pt-9 md:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#f8bd35] pb-3">
          <div>
            <h2 className="text-lg font-black uppercase text-[#17365f] dark:text-white">
              Browse Subjects
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Find notes, syllabus and previous papers subject-wise.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllSubjects((previous) => !previous)}
            className="bg-[#123b73] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#f8bd35] hover:text-[#09234b]"
          >
            {showAllSubjects ? "Show Less ↑" : "View All Subjects →"}
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {displayedSubjects.map((subject) => (
            <button
              key={subject.id}
              type="button"
              onClick={() => chooseSubject(subject.name)}
              className="group border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#d6a52e] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eaf0f8] text-sm font-black text-[#123b73] dark:bg-slate-800 dark:text-blue-300">
                  {subject.code.slice(0, 3)}
                </span>

                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {subject.semesterName}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-[#17365f] group-hover:text-[#a36b12] dark:text-white">
                {subject.name}
              </h3>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {subject.code} · {subject.year}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-700">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  View study material
                </span>

                <span className="text-sm font-bold text-[#a36b12] transition group-hover:translate-x-1">
                  →
                </span>
              </div>
            </button>
          ))}
        </div>

        {!showAllSubjects && (
          <p className="mt-4 text-center text-xs text-slate-400">
            Showing {featuredSubjects.length} of {allSubjects.length} subjects
          </p>
        )}

        {showAllSubjects && (
          <p className="mt-4 text-center text-xs text-slate-400">
            Showing all {allSubjects.length} available subjects
          </p>
        )}
      </section>

      {/* Browse by Semester */}
      <section className="mx-auto max-w-7xl px-4 pt-9 md:px-6">
        <div className="mb-4 border-b-2 border-[#f8bd35] pb-3">
          <h2 className="text-lg font-black uppercase text-[#17365f] dark:text-white">
            Browse by Semester
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[
            {
              id: "sem1" as const,
              name: "Semester 1",
              detail: "First semester subjects and study resources",
              icon: "01",
            },
            {
              id: "sem2" as const,
              name: "Semester 2",
              detail: "Second semester subjects and study resources",
              icon: "02",
            },
          ].map((semester) => (
            <button
              key={semester.id}
              onClick={() => chooseSemester(semester.id)}
              className="flex min-h-36 items-center gap-6 border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-[#d6a52e] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
            >
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#f8bd35] bg-[#123b73] text-2xl font-black text-white">
                {semester.icon}
              </span>

              <span>
                <span className="block text-2xl font-black text-[#17365f] dark:text-white">
                  {semester.name}
                </span>

                <span className="mt-2 block text-xs text-slate-500 dark:text-slate-400">
                  {semester.detail}
                </span>

                <span className="mt-3 inline-block text-xs font-extrabold text-[#a36b12]">
                  Browse semester →
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Resources */}
      <section
        id="resource-results"
        className="mx-auto max-w-7xl scroll-mt-36 px-4 pb-12 pt-10 md:px-6"
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#f8bd35] pb-3">
          <div>
            <h2 className="text-lg font-black uppercase text-[#17365f] dark:text-white">
              {showResults ? "Search Results" : "Latest Study Resources"}
            </h2>

            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {visibleResources.length} resources available
            </p>
          </div>

          {showResults && (
            <button
              onClick={clearFilters}
              className="border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:border-[#123b73] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              Clear filters ✕
            </button>
          )}
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {[
            { label: "All", value: "all" as TypeFilter },
            { label: "Notes", value: "notes" as TypeFilter },
            { label: "Syllabus", value: "syllabus" as TypeFilter },
            { label: "Previous Papers", value: "pyqs" as TypeFilter },
          ].map((item) => (
            <button
              key={item.value}
              onClick={() => {
                setTypeFilter(item.value);
                setSearchSubmitted(true);
              }}
              className={`border px-4 py-2 text-xs font-bold transition ${
                typeFilter === item.value
                  ? "border-[#123b73] bg-[#123b73] text-white"
                  : "border-slate-300 bg-white text-slate-600 hover:border-[#123b73] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {visibleResources.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleResources.map((resource) => (
              <div
                key={resource.id}
                className="[&>*]:!rounded-none"
              >
                <ResourceCard resource={resource} />
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-slate-200 bg-white px-5 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="text-4xl">⌕</div>

            <h3 className="mt-4 text-lg font-extrabold text-[#17365f] dark:text-white">
              No resources found
            </h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Try another subject name, subject code or filter.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 bg-[#f8bd35] px-5 py-2.5 text-xs font-extrabold text-[#09234b]"
            >
              Show all resources
            </button>
          </div>
        )}
      </section>

      {/* Branches */}
      <section className="bg-[#e8edf3] py-10 dark:bg-[#172432]">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-5 flex items-center justify-between bg-[#123b73] px-5 py-3">
            <h2 className="text-base font-black uppercase text-white">
              Explore Your Branch
            </h2>

            <span className="text-xl text-[#f8bd35]">›</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { name: "Computer Science", code: "CSE", href: "/cse" },
              { name: "Mechanical", code: "ME", href: "/me" },
              { name: "Electrical", code: "EE", href: "/ee" },
              { name: "Civil", code: "CE", href: "/ce" },
              { name: "Electronics", code: "ECE", href: "/ece" },
            ].map((branch) => (
              <Link
                key={branch.code}
                href={branch.href}
                className="border border-slate-200 bg-white p-5 text-center shadow-sm transition hover:-translate-y-1 hover:border-[#f8bd35] hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
              >
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#123b73] text-sm font-black text-white">
                  {branch.code}
                </span>

                <h3 className="mt-3 text-sm font-extrabold text-[#17365f] dark:text-white">
                  {branch.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Student Reviews */}
      <ReviewsSection />

      {/* Footer */}
      <footer className="bg-[#071b38] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 md:px-6 lg:grid-cols-3">
          <div>
            <h2 className="text-xl font-black">KUK Tech Notes</h2>

            <p className="mt-3 max-w-sm text-xs leading-6 text-blue-100/70">
              A student-focused platform to access organised university notes,
              syllabus and previous year papers.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#f8bd35]">
              Quick Links
            </h3>

            <div className="mt-4 grid gap-3 text-xs text-blue-100/80">
              <Link href="/">Home</Link>
              <Link href="/cse">CSE Resources</Link>
              <Link href="/search">Search Resources</Link>
              <Link href="/contact">Contact</Link>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#f8bd35]">
              Useful Information
            </h3>

            <p className="mt-4 text-xs leading-6 text-blue-100/70">
              Resources are organised to make semester preparation easier.
              Always verify examination updates with official university
              notices.
            </p>

            <a
              href="https://kuk.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-block text-xs font-bold text-[#ffd36c] hover:underline"
            >
              Official KUK Website ↗
            </a>
          </div>
        </div>

        <div className="border-t border-white/10 px-4 py-4 text-center text-[11px] text-blue-100/60">
          © KUK Tech Notes - Built by Sakib
        </div>
      </footer>
    </main>
  );
}
