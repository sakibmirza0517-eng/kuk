
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onValue, ref as dbRef } from "firebase/database";
import { database } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import Reveal from "@/components/Reveal";

const ADMIN_EMAIL = "sakibmirza.05.17@gmail.com";

interface TrackedUser {
  uid: string;
  name: string;
  email: string;
  photo: string;
  lastActive: number;
}

interface Visitor {
  visitorId: string;
  uid: string | null;
  name: string;
  email: string;
  photo: string;
  connectedAt: number;
  lastSeen: number;
}

const timeAgo = (ts: number) => {
  if (!ts) return "Unknown";

  const mins = Math.max(0, Math.floor((Date.now() - ts) / 60000));

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;

  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;

  return `${Math.floor(hrs / 24)}d ago`;
};

const statusOf = (lastActive: number) => {
  const diff = Date.now() - (lastActive || 0);

  if (diff < 10 * 60000) {
    return {
      label: "Recently Active",
      cls: "bg-green-50 text-green-700 border-green-200 dark:bg-green-950/50 dark:text-green-400 dark:border-green-900",
      dot: "bg-green-500",
    };
  }

  if (diff < 24 * 60 * 60000) {
    return {
      label: "Active Today",
      cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900",
      dot: "bg-blue-500",
    };
  }

  return {
    label: "Idle",
    cls: "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
    dot: "bg-slate-400",
  };
};

function StatIcon({ type }: { type: string }) {
  const common = {
    width: 23,
    height: 23,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  switch (type) {
    case "users":
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" />
        </svg>
      );
    case "user":
      return (
        <svg {...common} viewBox="0 0 24 24">
          <circle cx="12" cy="8" r="4" />
          <path d="M5 21a7 7 0 0 1 14 0" />
        </svg>
      );
    case "guest":
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M12 3a9 9 0 1 0 9 9" />
          <path d="M12 7v5l3 2" />
          <path d="M19 3v5M16.5 5.5h5" />
        </svg>
      );
    default:
      return (
        <svg {...common} viewBox="0 0 24 24">
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-5 5" />
        </svg>
      );
  }
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b98516] dark:text-[#f8bd35] mb-2">
        {eyebrow}
      </p>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-[#123b73] dark:text-white">
        {title}
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
        {description}
      </p>
    </div>
  );
}

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [users, setUsers] = useState<TrackedUser[]>([]);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const isAdmin = user?.email === ADMIN_EMAIL;

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Registered users
  useEffect(() => {
    if (!isAdmin) return;

    const unsub = onValue(
      dbRef(database, "users"),
      (snap) => {
        const data = snap.val() || {};

        const list = (Object.values(data) as TrackedUser[]).sort(
          (a, b) => (b.lastActive || 0) - (a.lastActive || 0)
        );

        setUsers(list);
        setLoadingUsers(false);
      },
      (error) => {
        console.error("Users loading error:", error);
        setLoadingUsers(false);
      }
    );

    return () => unsub();
  }, [isAdmin]);

  // Live website visitors
  useEffect(() => {
    if (!isAdmin) return;

    const unsub = onValue(
      dbRef(database, "presence"),
      (snap) => {
        const data = snap.val() || {};
        setVisitors(Object.values(data) as Visitor[]);
      },
      (error) => {
        console.error("Presence loading error:", error);
      }
    );

    return () => unsub();
  }, [isAdmin]);

  // Sync Firebase Authentication users
  const handleSync = async () => {
    if (!user || syncing) return;

    setSyncing(true);

    try {
      const idToken = await user.getIdToken();

      const res = await fetch("/api/admin/sync-users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "User sync failed");
      }

      alert(`Successfully synced ${data.synced} users!`);
    } catch (error) {
      console.error("Sync failed:", error);
      alert("Sync failed: " + String(error));
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f6f8fc] dark:bg-[#07172e] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#123b73] border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-[#f6f8fc] dark:bg-[#07172e] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-3xl p-8 md:p-10 shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-5">
            <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="4" y="11" width="16" height="11" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v3" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-[#123b73] dark:text-white mb-2">
            Access Denied
          </h1>

          <p className="text-slate-500 dark:text-slate-400 mb-7">
            Ye page sirf authorized admin ke liye hai.
          </p>

          <Link
            href="/"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-[#123b73] hover:bg-[#0b2b57] text-white font-semibold transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  const now = Date.now();

  const recentlyActive = users.filter(
    (u) => u.lastActive && now - u.lastActive < 10 * 60000
  ).length;

  const activeToday = users.filter(
    (u) => u.lastActive && now - u.lastActive < 24 * 60 * 60000
  ).length;

  const activeWeek = users.filter(
    (u) => u.lastActive && now - u.lastActive < 7 * 24 * 60 * 60000
  ).length;

  const loggedInVisitors = visitors.filter((v) => Boolean(v.uid)).length;
  const anonymousVisitors = visitors.length - loggedInVisitors;

  const stats = [
    {
      label: "Total Users",
      value: users.length,
      type: "users",
      note: "Registered accounts",
    },
    {
      label: "Live Visitors",
      value: visitors.length,
      type: "globe",
      note: "Currently connected",
    },
    {
      label: "Logged-in Online",
      value: loggedInVisitors,
      type: "user",
      note: "Authenticated visitors",
    },
    {
      label: "Anonymous Online",
      value: anonymousVisitors,
      type: "guest",
      note: "Guest visitors",
    },
    {
      label: "Active This Week",
      value: activeWeek,
      type: "chart",
      note: "Recent engagement",
    },
  ];

  return (
    <main className="min-h-screen w-full bg-[#f6f8fc] dark:bg-[#07172e] flex flex-col overflow-x-hidden transition-colors">
      {/* ADMIN HEADER */}
      <section className="relative overflow-hidden bg-[#123b73] dark:bg-[#0b2344] text-white">
        <div className="absolute inset-0 pointer-events-none opacity-10">
          <div className="absolute -top-28 -right-20 w-96 h-96 rounded-full border-[45px] border-white" />
          <div className="absolute -bottom-40 right-1/4 w-96 h-96 rounded-full border-[35px] border-white" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-12 md:pt-10 md:pb-16">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-[#f8bd35] transition-colors"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="m15 18-6-6 6-6M9 12h12" />
              </svg>
              Back to Dashboard
            </Link>

            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              ADMIN ACCESS
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-7">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-lg px-3 py-1.5 text-xs font-bold text-[#f8bd35] mb-4">
                <span>ADMINISTRATION</span>
                <span className="text-white/40">/</span>
                <span className="text-white">OVERVIEW</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                Admin <span className="text-[#f8bd35]">Dashboard</span>
              </h1>

              <p className="text-white/70 mt-3 text-sm md:text-base max-w-xl leading-relaxed">
                Monitor your website activity, track registered users and
                manage live visitor analytics.
              </p>
            </div>

            {/* ADMIN ACTIONS */}
            <div className="flex flex-wrap items-center gap-3">
              {/* NEW RESOURCE MANAGEMENT BUTTON */}
              <Link
                href="/admin/resources"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#f8bd35] hover:bg-[#edaf22] text-[#081f42] font-bold text-sm shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="19"
                  height="19"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                  <path d="M8 7h8M8 11h8" />
                </svg>
                Resource Management
              </Link>

              <Link
                href="/admin/reviews"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-lg shadow-black/10 transition-all"
              >
                <span>⭐</span>
                Manage Student Reviews
              </Link>

              <button
                onClick={handleSync}
                disabled={syncing}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm shadow-lg shadow-black/10 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {syncing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Syncing Users...
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 7v5h-5M4 17v-5h5" />
                      <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
                    </svg>
                    Sync Firebase Users
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="mt-9 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/65">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f8bd35]" />
              KUK Tech Notes
            </span>
            <span>{user.email}</span>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-5 relative z-10 flex-grow">
        {/* STATISTICS */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 60} className="h-full">
              <div className="h-full min-h-[150px] bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-xl bg-[#edf3fb] dark:bg-[#19385f] text-[#123b73] dark:text-[#f8bd35] flex items-center justify-center">
                    <StatIcon type={stat.type} />
                  </div>
                  {stat.label === "Live Visitors" && (
                    <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide font-bold text-green-600 dark:text-green-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      Live
                    </span>
                  )}
                </div>

                <p className="text-3xl font-extrabold text-[#123b73] dark:text-white tabular-nums">
                  {loadingUsers && stat.label === "Total Users"
                    ? "–"
                    : stat.value}
                </p>

                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 mt-1">
                  {stat.label}
                </p>

                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {stat.note}
                </p>
              </div>
            </Reveal>
          ))}
        </section>

        {/* ACTIVITY SUMMARY */}
        <section className="mt-10">
          <Reveal>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-1 h-6 bg-[#f8bd35] rounded-full" />
              <h2 className="text-lg font-bold text-[#123b73] dark:text-white">
                User Activity Overview
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Recently Active
                  </p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                    {loadingUsers ? "–" : recentlyActive}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Last 10 minutes
                  </p>
                </div>
                <span className="w-10 h-10 rounded-xl bg-green-50 dark:bg-green-950/40 text-green-600 flex items-center justify-center text-xl">
                  ●
                </span>
              </div>

              <div className="bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Active Today
                  </p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                    {loadingUsers ? "–" : activeToday}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Last 24 hours
                  </p>
                </div>
                <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center">
                  <StatIcon type="chart" />
                </span>
              </div>

              <div className="bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Active This Week
                  </p>
                  <p className="text-2xl font-bold text-[#b98516] dark:text-[#f8bd35] mt-1">
                    {loadingUsers ? "–" : activeWeek}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Last 7 days
                  </p>
                </div>
                <span className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-[#b98516] dark:text-[#f8bd35] flex items-center justify-center">
                  <StatIcon type="users" />
                </span>
              </div>
            </div>
          </Reveal>
        </section>

        {/* LIVE VISITORS */}
        <section className="mt-12">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
              <SectionHeading
                eyebrow="REAL-TIME MONITORING"
                title="Live Website Visitors"
                description="See registered and anonymous visitors currently connected to your website."
              />

              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-900 text-green-700 dark:text-green-400 text-sm font-bold mb-6">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                {visitors.length} Online
              </span>
            </div>
          </Reveal>

          {visitors.length === 0 ? (
            <div className="text-center py-14 bg-white dark:bg-[#102747] rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="w-14 h-14 rounded-2xl bg-[#edf3fb] dark:bg-[#19385f] text-[#123b73] dark:text-[#f8bd35] flex items-center justify-center mx-auto mb-4">
                <StatIcon type="globe" />
              </div>
              <p className="font-bold text-[#123b73] dark:text-white">
                No visitors online
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Visitors will appear here when they connect to your website.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <p className="text-sm font-bold text-[#123b73] dark:text-white">
                  Current Connections
                </p>
                <span className="text-xs text-slate-400">
                  Live Firebase Presence
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {visitors.map((visitor, index) => (
                  <Reveal key={visitor.visitorId} delay={index * 30}>
                    <div className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 hover:bg-slate-50 dark:hover:bg-[#153052] transition-colors">
                      {visitor.photo ? (
                        <img
                          src={visitor.photo}
                          alt=""
                          className="w-11 h-11 rounded-full border-2 border-[#f8bd35] shrink-0 object-cover"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-[#edf3fb] dark:bg-[#19385f] text-[#123b73] dark:text-[#f8bd35] flex items-center justify-center shrink-0">
                          <StatIcon type={visitor.uid ? "user" : "globe"} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-[#123b73] dark:text-white truncate">
                          {visitor.uid
                            ? visitor.name || "Registered User"
                            : "Anonymous Visitor"}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                          {visitor.email || "Not logged in"}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {visitor.uid ? "Logged-in visitor" : "Guest visitor"}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-400 text-xs font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                          Online
                        </span>
                        <p className="text-[11px] text-slate-400 mt-1.5">
                          Connected
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* REGISTERED USERS */}
        <section className="mt-12 pb-16">
          <Reveal>
            <SectionHeading
              eyebrow="USER MANAGEMENT"
              title="Registered Users"
              description="Firebase Authentication users and their last recorded activity."
            />
          </Reveal>

          {loadingUsers ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 border-4 border-[#123b73] dark:border-[#f8bd35] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-14 bg-white dark:bg-[#102747] rounded-2xl border border-slate-200 dark:border-slate-700">
              <div className="w-14 h-14 rounded-2xl bg-[#edf3fb] dark:bg-[#19385f] text-[#123b73] dark:text-[#f8bd35] flex items-center justify-center mx-auto mb-4">
                <StatIcon type="users" />
              </div>
              <p className="font-bold text-[#123b73] dark:text-white">
                No registered users found
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Use the Sync Firebase Users button above to fetch users.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-[#102747] border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#123b73] dark:text-white">
                  All Accounts
                </p>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                  {users.length} Users
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-700">
                {users.map((u, index) => {
                  const status = statusOf(u.lastActive);

                  return (
                    <Reveal key={u.uid} delay={index * 25}>
                      <div className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-4 hover:bg-slate-50 dark:hover:bg-[#153052] transition-colors">
                        {u.photo ? (
                          <img
                            src={u.photo}
                            alt=""
                            className="w-11 h-11 rounded-full border-2 border-[#f8bd35] shrink-0 object-cover"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[#123b73] text-white flex items-center justify-center font-bold text-lg shrink-0">
                            {(u.name || "U").charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-sm text-[#123b73] dark:text-white truncate">
                            {u.name || "Unknown"}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                            {u.email || "No email available"}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            Registered account
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] sm:text-xs font-bold ${status.cls}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                            {status.label}
                          </span>
                          <p className="text-[11px] text-slate-400 mt-1.5">
                            {timeAgo(u.lastActive)}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>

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
            href="/dashboard"
            className="text-xs font-semibold text-white/70 hover:text-[#f8bd35] transition-colors"
          >
            Back to Dashboard →
          </Link>
        </div>
      </footer>
    </main>
  );
}
