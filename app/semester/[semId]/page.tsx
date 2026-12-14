
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Reveal from "@/components/Reveal";

// Original Google Drive links preserved
const subjectsData = {
  sem1: [
    {
      id: "english",
      name: "English",
      code: "ENG101",
      links: {
        notes: "https://drive.google.com/drive/folders/1Wbe1lwulzcD-lD1izqkZ24RrLulsgYeV",
        syllabus: "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs: "https://drive.google.com/drive/folders/1q-4SRtcJ1-Ty0LUae_JLcbzIMhlVyuVd",
      },
    },
    {
      id: "math1",
      name: "Math-1",
      code: "MAS101",
      links: {
        notes: "https://drive.google.com/drive/folders/1xjRIU_iT0Decq5a9S2vSc9hEiRl2Ck8B",
        syllabus: "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs: "https://drive.google.com/drive/folders/1Qd7i4-xDx_UYxthzzjm1_A4CQ11OnW2S",
      },
    },
    {
      id: "pps",
      name: "PPS",
      code: "CSE101",
      links: {
        notes: "https://drive.google.com/drive/folders/1lLK3sfUHxdBahSZzJSg3SvdP9zBxGEIN",
        syllabus: "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs: "https://drive.google.com/drive/folders/10f_HKBxWWWTTyu8gfHfubs8XUXCekVP9",
      },
    },
    {
      id: "sp",
      name: "SP",
      code: "SP101",
      links: {
        notes: "https://drive.google.com/drive/folders/1X210lKdabFc0t1HIQtbOv6ob1FHq-dOa",
        syllabus: "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs: "https://drive.google.com/drive/folders/1PkaYKaigaZGj5dFW_H2BDLR2r5Z2Ldby",
      },
    },
    {
      id: "uhv",
      name: "UHV",
      code: "HUM101",
      links: {
        notes: "https://drive.google.com/drive/folders/1s6Z88O34SlQChMC0sLp37rrWuYMVtR6L",
        syllabus: "https://drive.google.com/file/d/1Am_VuPxIBb0sSKOBjM8gko88fHrcVJhM/view?usp=drivesdk",
        pyqs: "https://drive.google.com/drive/folders/1A3IRocm5vyqhUsZQbuR1pP_NEuoxSKHR",
      },
    },
  ],
  sem2: [
    {
      id: "beee",
      name: "BEEE",
      code: "BEE101",
      links: {
        notes: "https://drive.google.com/drive/folders/1Kly87zCI3sxywxT7JPN1Su1G6e6iXhfl",
        syllabus: "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs: "https://drive.google.com/drive/folders/184fALIzMKKVHL_K04hYuDPh8PQX0CCpM",
      },
    },
    {
      id: "biology",
      name: "Biology",
      code: "BIO101",
      links: {
        notes: "https://drive.google.com/drive/folders/16thyRRpKSbbR-DXa_zWACg33NCpORTez",
        syllabus: "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs: "https://drive.google.com/drive/folders/1oX2yk__MeeHqqE9XK5c8l7pRjZwe8-gq",
      },
    },
    {
      id: "chemistry",
      name: "Chemistry",
      code: "CHE101",
      links: {
        notes: "https://drive.google.com/drive/folders/1vICRbS04j1fv6W75oLGULDLcSQF40FSK",
        syllabus: "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs: "https://drive.google.com/drive/folders/10__FtaeVh68eFekHy90AM09q8sv_pkkJ",
      },
    },
    {
      id: "egd",
      name: "EGD",
      code: "MEC101",
      links: {
        notes: "https://drive.google.com/drive/folders/1pDIVQn14NXMPJ5YSONGJuBvb4U97yx1o",
        syllabus: "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs: "https://drive.google.com/drive/folders/14KZj_y4cd_VI0qRQKxZN13EtjrDBsDKh",
      },
    },
    {
      id: "math2",
      name: "Math-2",
      code: "MAS201",
      links: {
        notes: "https://drive.google.com/drive/folders/1WsE71XPQgBgkkWUrrwmbE3fXay_ANrJF",
        syllabus: "https://drive.google.com/drive/folders/1fUWXAg7RHEzgD8cLaLiqIfFe9mz6erx5",
        pyqs: "https://drive.google.com/drive/folders/1TxRZdPm-59yn4b16Yxel8FiRMiEa71Ph",
      },
    },
  ],
};

function ResourceIcon({ type }: { type: "notes" | "syllabus" | "pyqs" }) {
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
  type: "notes" | "syllabus" | "pyqs";
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between gap-3 w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#102747] hover:border-[#123b73] dark:hover:border-[#f8bd35] hover:bg-[#f4f7fc] dark:hover:bg-[#183657] transition-all duration-200"
    >
      <span className="flex items-center gap-3 min-w-0">
        <span className="w-9 h-9 shrink-0 rounded-lg bg-[#edf3fb] dark:bg-[#19385f] text-[#123b73] dark:text-[#f8bd35] flex items-center justify-center">
          <ResourceIcon type={type} />
        </span>
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
        </span>
      </span>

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

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f6f8fc] dark:bg-[#07172e] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#123b73] dark:border-[#f8bd35] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!user) return null;

  const isValidSemester = semId === "sem1" || semId === "sem2";
  const subjects = subjectsData[semId as keyof typeof subjectsData] || subjectsData.sem1;
  const semesterName = semId === "sem1" ? "Semester 1" : "Semester 2";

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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {subjects.map((subject, index) => (
              <Reveal key={subject.id} delay={index * 70} className="h-full">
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
