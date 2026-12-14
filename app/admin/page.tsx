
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
      label: "● Recently Active",
      cls: "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-900/40 dark:text-teal-300 dark:border-teal-800",
    };
  }

  if (diff < 24 * 60 * 60000) {
    return {
      label: "Active Today",
      cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-800",
    };
  }

  return {
    label: "Idle",
    cls: "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
  };
};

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
      router.push("/login");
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

  // Live website visitors, including anonymous visitors
  useEffect(() => {
    if (!isAdmin) return;

    const unsub = onValue(
      dbRef(database, "presence"),
      (snap) => {
        const data = snap.val() || {};

        const list = Object.values(data) as Visitor[];

        setVisitors(list);
      },
      (error) => {
        console.error("Presence loading error:", error);
      }
    );

    return () => unsub();
  }, [isAdmin]);

  // Sync Firebase Authentication users
  const handleSync = async () => {
    if (!user) return;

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
      alert("Sync failed: " + String(error));
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center px-4">
        <div className="text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 max-w-md">
          <p className="text-4xl mb-4">🔒</p>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Access Denied
          </h1>

          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Ye page sirf admin ke liye hai.
          </p>

          <Link
            href="/"
            className="inline-block px-6 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold"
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
    { label: "Total Users", value: users.length, emoji: "👥" },
    { label: "Live Visitors", value: visitors.length, emoji: "🌐" },
    { label: "Logged-in Online", value: loggedInVisitors, emoji: "👤" },
    { label: "Anonymous Online", value: anonymousVisitors, emoji: "🕵️" },
    { label: "Active This Week", value: activeWeek, emoji: "📈" },
  ];

  return (
    <main className="min-h-screen w-full bg-white dark:bg-slate-950 flex flex-col overflow-x-hidden">
      {/* HEADER */}
      <section className="relative py-12 md:py-16 px-4 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-600 dark:text-slate-300 hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 transition-all mb-6"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
            Admin <span className="text-teal-600 dark:text-teal-400">Panel</span>
          </h1>

          <p className="text-slate-600 dark:text-slate-400 mt-3 text-base md:text-lg">
            Live website visitors and user analytics.
          </p>

          <button
            onClick={handleSync}
            disabled={syncing}
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50"
          >
            {syncing ? "Syncing..." : "🔄 Sync Firebase Users"}
          </button>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="py-10 md:py-14 px-4">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 80} className="h-full">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 md:p-6 h-full hover:border-teal-500 hover:shadow-lg transition-all">
                <p className="text-2xl mb-2">{stat.emoji}</p>

                <p className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white">
                  {loadingUsers && stat.label === "Total Users"
                    ? "–"
                    : stat.value}
                </p>

                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* LIVE VISITORS */}
      <section className="pb-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
                Live Website Visitors
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Logged-in and anonymous visitors currently connected.
              </p>
            </div>

            <span className="px-3 py-1.5 rounded-full bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300 text-sm font-semibold">
              ● {visitors.length} Online
            </span>
          </div>

          {visitors.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-4xl mb-3">🌐</p>

              <p className="text-slate-600 dark:text-slate-400">
                No visitors online right now.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visitors.map((visitor, index) => (
                <Reveal key={visitor.visitorId} delay={index * 40}>
                  <div className="flex items-center gap-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 md:p-5 hover:border-teal-500 transition-all">
                    {visitor.photo ? (
                      <img
                        src={visitor.photo}
                        alt=""
                        className="w-11 h-11 rounded-full border-2 border-teal-500 shrink-0 object-cover"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300 flex items-center justify-center text-xl shrink-0">
                        {visitor.uid ? "👤" : "🌐"}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-slate-900 dark:text-white truncate">
                        {visitor.uid
                          ? visitor.name || "Registered User"
                          : "Anonymous Visitor"}
                      </p>

                      <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 truncate">
                        {visitor.email || "Not logged in"}
                      </p>

                      <p className="text-xs text-slate-400 mt-1">
                        {visitor.uid
                          ? "Logged-in visitor"
                          : "Guest visitor"}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="inline-block px-3 py-1 rounded-full bg-green-50 text-green-700 dark:bg-green-900/40 dark:text-green-300 text-xs font-semibold">
                        ● Online
                      </span>

                      <p className="text-xs text-slate-400 mt-1.5">
                        Connected
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* REGISTERED USERS */}
      <section className="pb-16 md:pb-24 px-4 flex-grow">
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
              All Registered Users
            </h2>

            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Firebase Authentication users and their last recorded login.
            </p>
          </Reveal>

          {loadingUsers ? (
            <div className="flex justify-center py-16">
              <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <p className="text-4xl mb-3">👻</p>

              <p className="text-slate-600 dark:text-slate-400">
                Abhi koi registered user nahi mila. Upar Sync button dabao.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((u, index) => {
                const status = statusOf(u.lastActive);

                return (
                  <Reveal key={u.uid} delay={index * 40}>
                    <div className="flex items-center gap-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 md:p-5 hover:border-teal-500 transition-all">
                      {u.photo ? (
                        <img
                          src={u.photo}
                          alt=""
                          className="w-11 h-11 rounded-full border-2 border-teal-500 shrink-0 object-cover"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-teal-600 text-white flex items-center justify-center font-bold shrink-0">
                          {(u.name || "U").charAt(0)}
                        </div>
                      )}

                      <div className="min-w-0 flex-grow">
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          {u.name || "Unknown"}
                        </p>

                        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 truncate">
                          {u.email}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`inline-block px-3 py-1 rounded-full border text-xs font-semibold ${status.cls}`}
                        >
                          {status.label}
                        </span>

                        <p className="text-xs text-slate-400 mt-1.5">
                          {timeAgo(u.lastActive)}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 px-4 text-center">
        <p className="text-sm text-slate-500">
          © KUK Tech Notes - Built by Sakib
        </p>
      </footer>
    </main>
  );
}
