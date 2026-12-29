
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type Review = {
  id: string;
  name: string;
  rating: number;
  message: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
};

const ADMIN_EMAIL = "sakibmirza.05.17@gmail.com";

export default function AdminReviewsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!user) return;

    try {
      const token = await user.getIdToken();

      const response = await fetch("/api/admin/reviews", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load reviews.");
      }

      setReviews(data.reviews || []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load reviews."
      );
    }
  }, [user]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user?.email === ADMIN_EMAIL) {
      void load();
    }
  }, [user, load]);

  async function moderate(
    id: string,
    action: "approve" | "reject" | "delete"
  ) {
    if (!user) return;

    setBusy(id);
    setError("");

    try {
      const token = await user.getIdToken();

      const response = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, action }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Action failed.");
      }

      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    } finally {
      setBusy("");
    }
  }

  if (loading || !user) {
    return (
      <main className="min-h-screen bg-[#f6f8fc] dark:bg-[#07172e]" />
    );
  }

  if (user.email !== ADMIN_EMAIL) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center dark:text-white">
        <h1 className="text-2xl font-bold">Access denied</h1>
        <Link href="/" className="mt-5 inline-block text-blue-700 underline">
          Back home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f8fc] px-4 py-10 dark:bg-[#07172e]">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/admin"
          className="text-sm font-bold text-[#123b73] dark:text-[#f8bd35]"
        >
          ← Back to Admin Dashboard
        </Link>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#b98516] dark:text-[#f8bd35]">
              Moderation
            </p>

            <h1 className="mt-1 text-3xl font-black text-[#123b73] dark:text-white">
              Student Reviews
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Approve reviews before they appear on the homepage.
            </p>
          </div>

          <button
            onClick={() => void load()}
            className="border border-slate-300 px-4 py-2 text-sm font-bold dark:border-slate-600 dark:text-white"
          >
            Refresh
          </button>
        </div>

        {error && (
          <p className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-7 space-y-4">
          {reviews.length ? (
            reviews.map((review) => (
              <article
                key={review.id}
                className="border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#102747]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-extrabold text-[#123b73] dark:text-white">
                      {review.name}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(review.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 text-xs font-bold uppercase ${
                      review.status === "approved"
                        ? "bg-green-100 text-green-700"
                        : review.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {review.status}
                  </span>
                </div>

                <p className="mt-3 text-amber-500">
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-slate-200">
                  {review.message}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {review.status !== "approved" && (
                    <button
                      disabled={!!busy}
                      onClick={() => void moderate(review.id, "approve")}
                      className="bg-green-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                    >
                      Approve
                    </button>
                  )}

                  {review.status !== "rejected" && (
                    <button
                      disabled={!!busy}
                      onClick={() => void moderate(review.id, "reject")}
                      className="bg-amber-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}

                  <button
                    disabled={!!busy}
                    onClick={() => {
                      if (window.confirm("Delete this review permanently?")) {
                        void moderate(review.id, "delete");
                      }
                    }}
                    className="bg-red-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))
          ) : (
            <div className="border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No reviews submitted yet.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
