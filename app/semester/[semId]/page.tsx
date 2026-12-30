
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Reveal from "@/components/Reveal";
import {
  subjectsData,
  type ResourceType,
  type SemesterId,
  type SubjectResource,
  type SearchResource,
} from "@/lib/resources";

type ManagedSubject = {
  id: string;
  name: string;
  code: string;
  semester: SemesterId;
  semesterName: string;
  branch: string;
  year: string;
};

type SubjectCardData = {
  id: string;
  name: string;
  code: string;
  links: Record<ResourceType, string>;
};

const EMPTY_LINKS: Record<ResourceType, string> = {
  notes: "",
  syllabus: "",
  pyqs: "",
};

function isResourceType(value: string): value is ResourceType {
  return value === "notes" || value === "syllabus" || value === "pyqs";
}

function ResourceIcon({ type }: { type: ResourceType }) {
  const common = {
    width: 19,
    height: 19,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (type === "notes") {
    return (
      <svg {...common} viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h8M8 9h2" />
      </svg>
    );
  }

  if (type === "syllabus") {
    return (
      <svg {...common} viewBox="0 0 24 24">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    );
  }

  return (
    <svg {...common} viewBox="0 0 24 24">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h5" />
    </svg>
  );
}

function ResourceLink({
  href,
  type,
  label,
}: {
  href: string;
  type: ResourceType;
  label: string;
}) {
  const content = (
    <>
      <span className="flex items-center gap-3 min-w-0">
        <span className="w-9 h-9 shrink-0 rounded-lg bg-[#edf3fb] dark:bg-[#19385f] text-[#123b73] dark:text-[#f8bd35] flex items-center justify-center">
          <ResourceIcon type={type} />
        </span>

        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
        </span>
      </span>

      {href ? (
        <svg
          className="shrink-0 text-slate-400 group-hover:text-[#123b73] dark:group-hover:text-[#f8bd35] transition-colors"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M7 17 17 7M7 7h10v10" />
        </svg>
      ) : (
        <span className="shrink-0 text-[10px] font-semibold text-slate-400 dark:text-slate-500">
          Not added yet
        </span>
      )}
    </>
  );

  const className =
    "group flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl border transition-all duration-200 " +
    (href
      ? "border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102747] hover:border-[#123b73] dark:hover:border-[#f8bd35] hover:bg-[#f4f7fc] dark:hover:bg-[#183657]"
      : "border-slate-100 dark:border-slate-700/60 bg-slate-50 dark:bg-[#0c203b] opacity-70 cursor-not-allowed");

  if (!href) {
    return <div className={className}>{content}</div>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {content}
    </a>
  );
}

export default function SemesterPage({
  params,
}: {
  params: Promise<{ semId: string }>;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { semId } = use(params);

  const [managedSubjects, setManagedSubjects] = useState<ManagedSubject[]>([]);
  const [managedResources, setManagedResources] = useState<SearchResource[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;

    async function loadData() {
      setDataLoading(true);

      try {
        const [subjectsResponse, resourcesResponse] = await Promise.all([
          fetch("/api/subjects", { cache: "no-store" }),
          fetch("/api/resources", { cache: "no-store" }),
        ]);

        if (!subjectsResponse.ok || !resourcesResponse.ok) {
          throw new Error("Unable to load semester resources.");
        }

        const subjectsDataResponse = await subjectsResponse.json();
        const resourcesDataResponse = await resourcesResponse.json();

        if (!cancelled) {
          setManagedSubjects(
            Array.isArray(subjectsDataResponse.subjects)
              ? subjectsDataResponse.subjects
              : []
          );

          setManagedResources(
            Array.isArray(resourcesDataResponse.resources)
              ? resourcesDataResponse.resources
              : []
          );
        }
      } catch (error) {
        console.error("Semester data loading error:", error);
      } finally {
        if (!cancelled) {
          setDataLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const isValidSemester = /^sem[1-9]\d*$/.test(semId);
  const semesterNumber = isValidSemester
    ? Number(semId.replace("sem", ""))
    : 0;
  const semesterName = `Semester ${semesterNumber}`;

  const subjects = useMemo(() => {
    if (!isValidSemester) return [];

    const subjectMap = new Map<string, SubjectCardData>();

    // Keep all original subjects and their existing Google Drive links.
    const staticSubjects =
      subjectsData[semId as keyof typeof subjectsData] || [];

    for (const subject of staticSubjects as SubjectResource[]) {
      subjectMap.set(subject.id, {
        id: subject.id,
        name: subject.name,
        code: subject.code,
        links: {
          notes: subject.links.notes || "",
          syllabus: subject.links.syllabus || "",
          pyqs: subject.links.pyqs || "",
        },
      });
    }

    // Add subjects created through the admin panel.
    for (const subject of managedSubjects) {
      if (subject.semester !== semId) continue;

      const existing = subjectMap.get(subject.id);

      subjectMap.set(subject.id, {
        id: subject.id,
        name: subject.name,
        code: subject.code,
        links: existing?.links || { ...EMPTY_LINKS },
      });
    }

    // Attach published resources to their respective subjects.
    for (const resource of managedResources) {
      if (resource.semester !== semId) continue;
      if (!isResourceType(resource.type)) continue;

      const existing = subjectMap.get(resource.subjectId);

      if (existing) {
        subjectMap.set(resource.subjectId, {
          ...existing,
          links: {
            ...existing.links,
            [resource.type]: resource.url,
          },
        });
      } else {
        // Fallback for a published resource whose subject is not
        // currently present in the public subjects list.
        subjectMap.set(resource.subjectId, {
          id: resource.subjectId,
          name: resource.subjectName,
          code: resource.subjectCode,
          links: {
            ...EMPTY_LINKS,
            [resource.type]: resource.url,
          },
        });
      }
    }

    return Array.from(subjectMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [semId, isValidSemester, managedSubjects, managedResources]);

  if (loading || (user && dataLoading)) {
    return (
      <main className="min-h-screen bg-[#f6f8fc] dark:bg-[#07172e] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#123b73] dark:border-[#f8bd35] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!user) return null;

  if (!isValidSemester) {
    return (
      <main className="min-h-screen bg-[#f6f8fc] dark:bg-[#07172e] flex items-center justify-center px-4">
        <div className="text-center bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-2xl p-8 max-w-md">
          <h1 className="text-2xl font-bold text-[#123b73] dark:text-white">
            Semester Not Found
          </h1>

          <p className="text-slate-500 dark:text-slate-400 mt-3 mb-6">
            The semester you are looking for does not exist.
          </p>

          <Link
            href="/first-year"
            className="inline-flex px-5 py-3 rounded-xl bg-[#123b73] text-white font-semibold hover:bg-[#0b2b57] transition-colors"
          >
            Back to First Year
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#f6f8fc] dark:bg-[#07172e] flex flex-col overflow-x-hidden transition-colors">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden bg-[#123b73] dark:bg-[#0b2344] text-white">
        <div className="absolute inset-0 pointer-events-none opacity-[0.08]">
          <div className="absolute -top-32 -right-20 w-96 h-96 rounded-full border-[45px] border-white" />
          <div className="absolute -bottom-48 right-1/3 w-96 h-96 rounded-full border-[35px] border-white" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-12 md:pt-10 md:pb-16">
          <Link
            href="/first-year"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-[#f8bd35] transition-colors mb-9"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="m15 18-6-6 6-6M9 12h12" />
            </svg>
            Back to First Year
          </Link>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-7">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-bold text-[#f8bd35] mb-4">
                FIRST YEAR
                <span className="text-white/40">/</span>
                ACADEMIC RESOURCES
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                {semesterName}
                <span className="text-[#f8bd35]"> Subjects</span>
              </h1>

              <p className="text-white/70 mt-3 text-sm md:text-base max-w-xl leading-relaxed">
                Access handwritten notes, official syllabus and previous year
                question papers for your subjects.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 border border-white/15 rounded-2xl px-4 py-3">
              <div className="w-10 h-10 rounded-xl bg-[#f8bd35] text-[#081f42] flex items-center justify-center font-extrabold">
                {subjects.length}
              </div>

              <div>
                <p className="font-bold text-sm">Subjects Available</p>
                <p className="text-xs text-white/60">Semester resources</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center gap-3 text-xs text-white/65">
            <span className="inline-flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#f8bd35]" />
              Logged in as
            </span>

            <span className="font-semibold text-white">
              {user.displayName || user.email}
            </span>
          </div>
        </div>
      </section>

      {/* SUBJECTS */}
      <section className="flex-grow py-10 md:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b98516] dark:text-[#f8bd35] mb-2">
                EXPLORE YOUR MATERIAL
              </p>

              <h2 className="text-2xl md:text-3xl font-bold text-[#123b73] dark:text-white">
                Choose Your Subject
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Select a resource below to open it in Google Drive.
              </p>
            </div>

            <span className="text-xs font-semibold px-3 py-2 rounded-full bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300">
              {subjects.length} Subjects
            </span>
          </div>

          {subjects.length === 0 ? (
            <div className="text-center bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-2xl p-10">
              <h3 className="text-lg font-bold text-[#123b73] dark:text-white">
                No subjects added yet
              </h3>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Subjects for this semester will appear here once they are
                created in the admin panel.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {subjects.map((subject, index) => (
                <Reveal
                  key={subject.id}
                  delay={index * 70}
                  className="h-full"
                >
                  <article className="group relative bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 sm:p-6 h-full flex flex-col shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#123b73] dark:hover:border-[#f8bd35] transition-all duration-300">
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-[#edf3fb] dark:bg-[#19385f] text-[#123b73] dark:text-[#f8bd35] flex items-center justify-center font-extrabold text-lg">
                        {subject.name.substring(0, 2).toUpperCase()}
                      </div>

                      <span className="px-3 py-1.5 rounded-lg bg-[#fff7e4] dark:bg-[#3a2d12] text-[#94640c] dark:text-[#f8bd35] text-xs font-bold">
                        {subject.code}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#123b73] dark:text-white">
                      {subject.name}
                    </h3>

                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 mb-6">
                      {semesterName} academic material
                    </p>

                    <div className="mt-auto space-y-2.5">
                      <ResourceLink
                        href={subject.links.notes}
                        type="notes"
                        label="Handwritten Notes"
                      />

                      <ResourceLink
                        href={subject.links.syllabus}
                        type="syllabus"
                        label="Syllabus Copy"
                      />

                      <ResourceLink
                        href={subject.links.pyqs}
                        type="pyqs"
                        label="Previous Year Papers"
                      />
                    </div>

                    <div className="absolute bottom-0 left-6 right-6 h-[3px] rounded-full bg-[#f8bd35] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0b2344] text-white px-4 py-7">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <Link href="/" className="font-bold tracking-tight">
            KUK Tech <span className="text-[#f8bd35]">Notes</span>
          </Link>

          <p className="text-xs text-white/60 text-center">
            © {new Date().getFullYear()} KUK Tech Notes. Built by Sakib.
          </p>

          <Link
            href="/first-year"
            className="text-xs font-semibold text-white/70 hover:text-[#f8bd35] transition-colors"
          >
            First Year Resources →
          </Link>
        </div>
      </footer>
    </main>
  );
}
