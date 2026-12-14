
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Reveal from "@/components/Reveal";

const quickLinks = [
  {
    href: "/semester/sem1",
    title: "Semester 1",
    desc: "English, Math-1, PPS, SP and UHV",
    icon: "book",
    tag: "Study Materials",
  },
  {
    href: "/semester/sem2",
    title: "Semester 2",
    desc: "BEEE, Biology, Chemistry, EGD and Math-2",
    icon: "graduation",
    tag: "Study Materials",
  },
  {
    href: "/cse",
    title: "CSE Branch",
    desc: "Explore all years and semesters",
    icon: "computer",
    tag: "Explore Branch",
  },
  {
    href: "/contact",
    title: "Share Resources",
    desc: "Contribute notes, PYQs and study material",
    icon: "share",
    tag: "Contribute",
  },
];

function QuickIcon({ name }: { name: string }) {
  const common = {
    className: "w-7 h-7",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "book":
      return (
        <svg {...common}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z" />
          <path d="M4 5.5v15A2.5 2.5 0 0 1 6.5 18H20" />
          <path d="M8 7h8M8 11h7" />
        </svg>
      );

    case "graduation":
      return (
        <svg {...common}>
          <path d="m2 9 10-5 10 5-10 5z" />
          <path d="M6 11v5c3.5 3 8.5 3 12 0v-5" />
          <path d="M22 9v6" />
        </svg>
      );

    case "computer":
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="13" rx="2" />
          <path d="M8 21h8M12 17v4M7 8h10M7 12h6" />
        </svg>
      );

    case "share":
      return (
        <svg {...common}>
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" />
        </svg>
      );

    default:
      return null;
  }
}

function ArrowIcon() {
  return (
    <svg
      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M5 12h14m-6-6 6 6-6 6"
      />
    </svg>
  );
}

export default function DashboardPage() {
  const { user, loading, logOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  const handleLogout = async () => {
    try {
      await logOut();
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#071426]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-11 h-11 border-4 border-[#123b73] dark:border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Loading your dashboard...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#071426]">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Redirecting to login...
        </p>
      </main>
    );
  }

  const firstName = user.displayName?.trim().split(" ")[0] || "Student";

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#f5f7fb] dark:bg-[#071426] text-slate-900 dark:text-slate-100">

      {/* Dashboard Header */}
      <section className="relative overflow-hidden bg-[#081f42] text-white">
        <div className="absolute -right-24 -top-32 w-96 h-96 rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-20 w-72 h-72 rounded-full border border-white/10" />
        <div className="absolute right-1/4 bottom-[-130px] w-72 h-72 rounded-full bg-[#f8bd35]/10 blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">

            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-blue-100 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#f8bd35]" />
                STUDENT DASHBOARD
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                Welcome back,
                <span className="block text-[#f8bd35] mt-1">
                  {firstName}!
                </span>
              </h1>

              <p className="mt-5 text-sm sm:text-base md:text-lg text-blue-100/80 leading-relaxed max-w-xl">
                Your study resources, notes and previous year questions
                are just a click away. Keep learning and keep growing.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-8">
                <Link
                  href="/search"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#f8bd35] px-5 py-3 text-sm font-bold text-[#081f42] hover:bg-amber-300 transition-colors shadow-lg shadow-black/10"
                >
                  Explore Resources
                  <ArrowIcon />
                </Link>

                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  Back to Home
                </Link>
              </div>
            </div>

            {/* Profile Card */}
            <div className="w-full lg:max-w-sm rounded-2xl border border-white/15 bg-white/[0.08] backdrop-blur-md p-5 sm:p-6 shadow-xl">
              <div className="flex items-center gap-4">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={`${user.displayName || "Student"} profile`}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full border-2 border-[#f8bd35] object-cover"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-[#f8bd35] text-[#081f42] flex items-center justify-center text-xl font-extrabold">
                    {(user.displayName || "S").charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-blue-200 font-medium mb-1">
                    Signed in as
                  </p>
                  <h2 className="font-bold text-white truncate">
                    {user.displayName || "Student"}
                  </h2>
                  <p className="text-xs text-blue-100/70 truncate mt-1">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="h-px bg-white/15 my-5" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Your Account
                  </p>
                  <p className="text-xs text-blue-100/60 mt-1">
                    Manage your session
                  </p>
                </div>

                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-300/30 bg-red-500/10 px-4 py-2.5 text-sm font-semibold text-red-100 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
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
                      d="M15 17l5-5-5-5M20 12H9m3 8H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7"
                    />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">

        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-[#b98513] dark:text-[#f8bd35] mb-2">
                YOUR LEARNING SPACE
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#081f42] dark:text-white">
                Quick Access
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Jump straight to the resources you need.
              </p>
            </div>

            <Link
              href="/search"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#123b73] dark:text-blue-300 hover:text-[#b98513] dark:hover:text-[#f8bd35] transition-colors"
            >
              Browse all resources
              <ArrowIcon />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {quickLinks.map((item, index) => (
            <Reveal
              key={item.href}
              delay={index * 100}
              className="h-full"
            >
              <Link
                href={item.href}
                className="group relative flex flex-col h-full min-h-[245px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1d33] p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#f8bd35] transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-7">
                  <div className="w-14 h-14 rounded-2xl bg-[#edf3fb] dark:bg-[#162d4d] text-[#123b73] dark:text-blue-300 flex items-center justify-center group-hover:bg-[#123b73] group-hover:text-white dark:group-hover:bg-[#f8bd35] dark:group-hover:text-[#081f42] transition-colors duration-300">
                    <QuickIcon name={item.icon} />
                  </div>

                  <span className="text-[#123b73]/30 dark:text-white/20 group-hover:text-[#b98513] dark:group-hover:text-[#f8bd35] transition-colors">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M7 17 17 7M7 7h10v10"
                      />
                    </svg>
                  </span>
                </div>

                <span className="text-[10px] font-bold tracking-widest uppercase text-[#b98513] dark:text-[#f8bd35] mb-2">
                  {item.tag}
                </span>

                <h3 className="text-lg font-extrabold text-[#081f42] dark:text-white mb-2">
                  {item.title}
                </h3>

                <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400 flex-grow">
                  {item.desc}
                </p>

                <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-sm font-bold text-[#123b73] dark:text-blue-300 group-hover:text-[#b98513] dark:group-hover:text-[#f8bd35] transition-colors">
                    Open Section
                  </span>
                  <span className="text-[#123b73] dark:text-blue-300 group-hover:text-[#b98513] dark:group-hover:text-[#f8bd35]">
                    <ArrowIcon />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Help Section */}
        <Reveal delay={200}>
          <div className="mt-10 rounded-2xl border border-[#123b73]/10 dark:border-slate-700 bg-gradient-to-r from-[#edf3fb] to-white dark:from-[#102746] dark:to-[#0d1d33] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <h3 className="text-lg font-extrabold text-[#081f42] dark:text-white">
                Looking for something specific?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                Find notes, syllabus and PYQs using the resource search.
              </p>
            </div>

            <Link
              href="/search"
              className="inline-flex items-center justify-center gap-2 shrink-0 rounded-xl bg-[#123b73] hover:bg-[#081f42] dark:bg-[#f8bd35] dark:hover:bg-amber-300 px-5 py-3 text-sm font-bold text-white dark:text-[#081f42] transition-colors"
            >
              Search Resources
              <ArrowIcon />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#09182b] py-7 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} KUK Tech Notes
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Made for KUK B.Tech students
          </p>
        </div>
      </footer>
    </main>
  );
}
