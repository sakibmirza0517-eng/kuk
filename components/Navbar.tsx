
"use client";

import { useState } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";

const ADMIN_EMAIL = "sakibmirza.05.17@gmail.com";

const branches = [
  { id: "cse", name: "Computer Science (CSE)" },
  { id: "me", name: "Mechanical (ME)" },
  { id: "ee", name: "Electrical (EE)" },
  { id: "ce", name: "Civil (CE)" },
  { id: "ece", name: "Electronics (ECE)" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [branchesOpen, setBranchesOpen] = useState(false);

  const { user, logOut } = useAuth();

  const isAdmin =
    (user?.email || "").toLowerCase().trim() ===
    ADMIN_EMAIL.toLowerCase();

  const closeMobile = () => {
    setMobileOpen(false);
    setBranchesOpen(false);
  };

  const handleLogout = async () => {
    await logOut();
    closeMobile();
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Brand Header */}
      <div className="border-b border-white/10 bg-[#123b73] text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">

          {/* Logo and Brand */}
          <Link
            href="/"
            onClick={closeMobile}
            className="group flex min-w-0 items-center gap-3"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#f8bd35]/70 bg-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6 text-[#123b73]"
              >
                <path d="M3 7 12 3l9 4-9 4-9-4Z" />
                <path d="M6 10v5c4 3 8 3 12 0v-5M21 8v6" />
              </svg>
            </div>

            <div className="min-w-0">
              <span className="block truncate text-lg font-extrabold tracking-tight sm:text-xl md:text-2xl">
                KUK Tech Notes
              </span>

              <span className="mt-0.5 block truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-blue-100 sm:text-[10px]">
                Your University Study Companion
              </span>
            </div>
          </Link>

          {/* Desktop Actions */}
          <div className="hidden shrink-0 items-center gap-3 md:flex">
            <ThemeToggle />

            {user ? (
              <>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="rounded-xl border border-[#f8bd35]/70 px-4 py-2.5 text-xs font-bold text-[#ffcf63] transition hover:bg-[#f8bd35] hover:text-[#09234b]"
                  >
                    Admin Panel
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl bg-[#f8bd35] px-5 py-2.5 text-xs font-extrabold text-[#182c48] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#ffd36c] hover:shadow-md"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-xl bg-[#f8bd35] px-5 py-2.5 text-xs font-extrabold text-[#182c48] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#ffd36c] hover:shadow-md"
              >
                Student Login
                <span className="ml-2">→</span>
              </Link>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex shrink-0 items-center gap-2 md:hidden">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileOpen((value) => !value)}
              aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              {mobileOpen ? (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Navigation */}
      <nav className="hidden border-b border-[#071b38] bg-[#081f42] text-white md:block">
        <div className="mx-auto flex max-w-7xl items-stretch px-4 lg:px-8">

          <Link
            href="/"
            className="flex items-center gap-2 border-r border-white/10 px-5 py-4 text-[11px] font-extrabold tracking-wide transition hover:bg-[#17477f] hover:text-[#ffd05a]"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1V10Z" />
            </svg>
            HOME
          </Link>

          {/* Branch Dropdown */}
          <div className="group relative">
            <button
              type="button"
              onClick={() => setBranchesOpen((value) => !value)}
              aria-expanded={branchesOpen}
              className="flex h-full items-center gap-2 border-r border-white/10 px-5 py-4 text-[11px] font-extrabold tracking-wide transition hover:bg-[#17477f] hover:text-[#ffd05a]"
            >
              BRANCHES

              <svg
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  branchesOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <div
              className={`absolute left-0 top-full z-50 w-64 overflow-hidden rounded-b-xl border border-slate-200 bg-white py-2 text-slate-800 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white ${
                branchesOpen ? "block" : "hidden group-hover:block"
              }`}
            >
              <p className="px-4 py-2 text-[10px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Select your branch
              </p>

              {branches.map((branch) => (
                <Link
                  key={branch.id}
                  href={`/${branch.id}`}
                  onClick={() => setBranchesOpen(false)}
                  className="flex items-center justify-between px-4 py-3 text-xs font-semibold transition hover:bg-blue-50 hover:text-[#123b73] dark:hover:bg-slate-800 dark:hover:text-[#ffd05a]"
                >
                  {branch.name}

                  <svg
                    className="h-3.5 w-3.5 text-slate-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/search"
            className="flex items-center gap-2 border-r border-white/10 px-5 py-4 text-[11px] font-extrabold tracking-wide transition hover:bg-[#17477f] hover:text-[#ffd05a]"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>
            STUDY MATERIAL
          </Link>

          <Link
            href="/contact"
            className="flex items-center gap-2 border-r border-white/10 px-5 py-4 text-[11px] font-extrabold tracking-wide transition hover:bg-[#17477f] hover:text-[#ffd05a]"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            CONTACT
          </Link>

          <div className="ml-auto flex items-center gap-2 px-4 text-[10px] font-medium tracking-wide text-blue-100">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f8bd35]" />
            Learn · Prepare · Succeed
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <nav className="border-t border-white/10 bg-[#09234b] px-4 py-4 text-white shadow-xl md:hidden">
          <div className="mx-auto grid max-w-7xl gap-1">

            <Link
              href="/"
              onClick={closeMobile}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              <span className="text-[#ffd05a]">⌂</span>
              Home
            </Link>

            <Link
              href="/search"
              onClick={closeMobile}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              <span className="text-[#ffd05a]">⌕</span>
              Study Material
            </Link>

            <div className="my-2 border-t border-white/10" />

            <p className="px-3 py-2 text-[10px] font-extrabold tracking-[0.18em] text-[#f8bd35]">
              BROWSE BRANCHES
            </p>

            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {branches.map((branch) => (
                <Link
                  key={branch.id}
                  href={`/${branch.id}`}
                  onClick={closeMobile}
                  className="rounded-xl px-3 py-3 text-sm text-blue-100 transition hover:bg-white/10 hover:text-white"
                >
                  {branch.name}
                </Link>
              ))}
            </div>

            <div className="my-2 border-t border-white/10" />

            <Link
              href="/contact"
              onClick={closeMobile}
              className="rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-white/10"
            >
              Contact
            </Link>

            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={closeMobile}
                  className="rounded-xl px-3 py-3 text-sm font-semibold transition hover:bg-white/10"
                >
                  My Dashboard
                </Link>

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={closeMobile}
                    className="rounded-xl px-3 py-3 text-sm font-semibold text-[#ffd36c] transition hover:bg-white/10"
                  >
                    Admin Panel
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 rounded-xl bg-[#f8bd35] px-4 py-3 text-sm font-extrabold text-[#09234b] transition hover:bg-[#ffd36c]"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={closeMobile}
                className="mt-2 rounded-xl bg-[#f8bd35] px-4 py-3 text-center text-sm font-extrabold text-[#09234b] transition hover:bg-[#ffd36c]"
              >
                Student Login →
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
