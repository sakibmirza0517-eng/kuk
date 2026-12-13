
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

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = async () => {
    await logOut();
    closeMobile();
  };

  return (
    <header className="sticky top-0 z-50 shadow-md">
      {/* Main brand header */}
      <div className="bg-[#123b73] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-6 md:py-5">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#f8bd35] bg-white text-[#123b73]">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                <path d="M3 7 12 3l9 4-9 4-9-4Z" />
                <path d="M6 10v5c4 3 8 3 12 0v-5M21 8v6" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="block truncate text-xl font-extrabold sm:text-2xl">
                KUK Tech Notes
              </span>
              <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.18em] text-blue-100 sm:text-xs">
                Your University Study Companion
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            <ThemeToggle />

            {user ? (
              <>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="rounded-md border border-[#f8bd35] px-4 py-2 text-xs font-bold text-[#ffcf63] hover:bg-[#f8bd35] hover:text-[#09234b]"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="rounded-md bg-[#f8bd35] px-5 py-2.5 text-xs font-extrabold text-[#182c48] hover:bg-[#ffd36c]"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="rounded-md bg-[#f8bd35] px-5 py-2.5 text-xs font-extrabold text-[#182c48] hover:bg-[#ffd36c]"
              >
                Student Login
              </Link>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation"
              className="rounded-md border border-white/30 p-2"
            >
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation bar */}
      <nav className="hidden border-b border-[#071b38] bg-[#081f42] text-white md:block">
        <div className="mx-auto flex max-w-7xl items-stretch px-4">
          <Link href="/" className="border-r border-white/10 px-6 py-3 text-xs font-bold hover:bg-[#17477f] hover:text-[#ffd05a]">
            HOME
          </Link>

          <div className="group relative">
            <button
              onClick={() => setBranchesOpen((v) => !v)}
              className="flex h-full items-center gap-2 border-r border-white/10 px-6 py-3 text-xs font-bold hover:bg-[#17477f] hover:text-[#ffd05a]"
            >
              BRANCHES <span>⌄</span>
            </button>

            <div className={`${branchesOpen ? "block" : "hidden group-hover:block"} absolute left-0 top-full z-50 w-60 border border-slate-200 bg-white py-1 text-slate-800 shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:text-white`}>
              {branches.map((branch) => (
                <Link
                  key={branch.id}
                  href={`/${branch.id}`}
                  onClick={() => setBranchesOpen(false)}
                  className="block px-4 py-3 text-xs font-semibold hover:bg-blue-50 hover:text-blue-800 dark:hover:bg-slate-800"
                >
                  {branch.name}
                </Link>
              ))}
            </div>
          </div>

          <Link href="/search" className="border-r border-white/10 px-6 py-3 text-xs font-bold hover:bg-[#17477f] hover:text-[#ffd05a]">
            STUDY MATERIAL
          </Link>
          <Link href="/contact" className="border-r border-white/10 px-6 py-3 text-xs font-bold hover:bg-[#17477f] hover:text-[#ffd05a]">
            CONTACT
          </Link>

          <div className="ml-auto flex items-center px-4 text-[11px] text-blue-100">
            Learn • Prepare • Succeed
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <nav className="border-t border-white/10 bg-[#09234b] px-4 py-3 text-white md:hidden">
          <div className="grid gap-1">
            <Link href="/" onClick={closeMobile} className="rounded px-3 py-3 text-sm hover:bg-white/10">
              Home
            </Link>
            <Link href="/search" onClick={closeMobile} className="rounded px-3 py-3 text-sm hover:bg-white/10">
              Study Material
            </Link>
            <p className="px-3 pt-3 text-[10px] font-bold tracking-widest text-[#f8bd35]">
              BRANCHES
            </p>
            {branches.map((branch) => (
              <Link
                key={branch.id}
                href={`/${branch.id}`}
                onClick={closeMobile}
                className="rounded px-3 py-2 text-sm text-blue-100 hover:bg-white/10"
              >
                {branch.name}
              </Link>
            ))}
            <Link href="/contact" onClick={closeMobile} className="rounded px-3 py-3 text-sm hover:bg-white/10">
              Contact
            </Link>

            {user ? (
              <>
                <Link href="/dashboard" onClick={closeMobile} className="rounded px-3 py-3 text-sm hover:bg-white/10">
                  My Dashboard
                </Link>
                {isAdmin && (
                  <Link href="/admin" onClick={closeMobile} className="rounded px-3 py-3 text-sm text-[#ffd36c] hover:bg-white/10">
                    Admin Panel
                  </Link>
                )}
                <button onClick={handleLogout} className="mt-2 rounded bg-[#f8bd35] px-3 py-3 text-sm font-extrabold text-[#09234b]">
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" onClick={closeMobile} className="mt-2 rounded bg-[#f8bd35] px-3 py-3 text-center text-sm font-extrabold text-[#09234b]">
                Student Login
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
