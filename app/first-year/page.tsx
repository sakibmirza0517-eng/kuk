
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Reveal from "@/components/Reveal";
import { subjectsData } from "@/lib/resources";

type ManagedSubject = {
  id: string;
  name: string;
  code: string;
  semester: string;
  semesterName: string;
  branch: string;
  year: string;
};

type SemesterCard = {
  id: string;
  name: string;
  subjects: string[];
};

export default function FirstYearPage() {
  const [managedSubjects, setManagedSubjects] = useState<ManagedSubject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadSubjects() {
      try {
        const response = await fetch("/api/subjects", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load subjects");
        }

        const data = await response.json();

        if (!cancelled && Array.isArray(data.subjects)) {
          setManagedSubjects(data.subjects);
        }
      } catch (error) {
        console.error("First year subjects loading error:", error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadSubjects();

    return () => {
      cancelled = true;
    };
  }, []);

  const semestersData = useMemo<SemesterCard[]>(() => {
    const semesterMap = new Map<string, SemesterCard>();

    // Preserve existing Semester 1 and Semester 2 subjects.
    Object.entries(subjectsData).forEach(([semesterId, subjects]) => {
      semesterMap.set(semesterId, {
        id: semesterId,
        name: `Semester ${semesterId.replace("sem", "")}`,
        subjects: subjects.map((subject) => subject.name),
      });
    });

    // Add semesters and subjects created through the admin panel.
    managedSubjects.forEach((subject) => {
      if (!/^sem[1-9]\d*$/.test(subject.semester)) return;

      const existing = semesterMap.get(subject.semester);

      if (existing) {
        if (!existing.subjects.includes(subject.name)) {
          existing.subjects.push(subject.name);
        }
      } else {
        semesterMap.set(subject.semester, {
          id: subject.semester,
          name: subject.semesterName,
          subjects: [subject.name],
        });
      }
    });

    return Array.from(semesterMap.values()).sort((a, b) => {
      const numberA = Number(a.id.replace("sem", ""));
      const numberB = Number(b.id.replace("sem", ""));
      return numberA - numberB;
    });
  }, [managedSubjects]);

  return (
    <main className="min-h-screen w-full bg-white dark:bg-slate-950 flex flex-col overflow-x-hidden">
      {/* HEADER */}
      <section className="relative py-12 md:py-16 px-4 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto">
          <Link
            href="/cse"
            style={{ animation: "fadeUp .5s ease-out both" }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 transition-all mb-6"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Back to CSE
          </Link>

          <h1
            style={{
              animation: "fadeUp .6s ease-out both",
              animationDelay: "0.1s",
            }}
            className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            First <span className="text-teal-600 dark:text-teal-400">Year</span>
          </h1>

          <p
            style={{
              animation: "fadeUp .6s ease-out both",
              animationDelay: "0.2s",
            }}
            className="text-slate-600 dark:text-slate-400 mt-3 text-base md:text-lg"
          >
            Select Your Semester — subjects ke hisaab se resources.
          </p>
        </div>
      </section>

      {/* SEMESTERS GRID */}
      <section className="py-12 md:py-20 px-4 flex-grow">
        <div className="max-w-5xl mx-auto">
          {loading && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
              Checking for newly added subjects...
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {semestersData.map((sem, i) => (
              <Reveal
                key={sem.id}
                delay={i * 120}
                className="h-full"
              >
                <Link
                  href={`/semester/${sem.id}`}
                  className="group block bg-white dark:bg-slate-900 p-6 md:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-teal-500 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 h-full"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                      {sem.name}
                    </h3>

                    <div className="w-10 h-10 rounded-lg bg-teal-50 dark:bg-teal-900/40 flex items-center justify-center group-hover:bg-teal-600 transition-colors">
                      <svg
                        className="w-5 h-5 text-teal-600 dark:text-teal-400 group-hover:text-white transition-colors"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18S10.832 18.477 12 19.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* SUBJECT CHIPS */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {sem.subjects.length > 0 ? (
                      sem.subjects.map((subject) => (
                        <span
                          key={subject}
                          className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium"
                        >
                          {subject}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-400">
                        Subjects coming soon
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {sem.subjects.length}{" "}
                      {sem.subjects.length === 1 ? "Subject" : "Subjects"}
                    </span>

                    <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold group-hover:bg-teal-600 group-hover:text-white transition-all">
                      View Subjects

                      <svg
                        className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 px-4 text-center">
        <p className="text-sm text-slate-500">
          &copy; {new Date().getFullYear()} KUK Tech Notes — Built by Sakib.
        </p>
      </footer>
    </main>
  );
}
