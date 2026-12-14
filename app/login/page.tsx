
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { allResources } from "@/lib/resources";

export default function LoginPage() {
  const { signInWithGoogle, user, loading } = useAuth();
  const router = useRouter();

  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const redirectedRef = useRef(false);

  function redirectAfterLogin() {
    if (redirectedRef.current) return;

    redirectedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const resourceId = params.get("resourceId");

    if (resourceId) {
      const resource = allResources.find(
        (item) => item.id === resourceId
      );

      if (resource) {
        window.location.assign(resource.url);
        return;
      }
    }

    router.replace("/dashboard");
  }

  useEffect(() => {
    if (!loading && user) {
      redirectAfterLogin();
    }
  }, [user, loading]);

  const handleGoogleSignIn = async () => {
    if (busyRef.current) return;

    busyRef.current = true;
    setBusy(true);

    try {
      await signInWithGoogle();
      redirectAfterLogin();
    } catch (error) {
      console.error("Login error:", error);
      alert("Login failed. Please try again.");
      busyRef.current = false;
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-white px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div
            style={{ animation: "fadeUp .5s ease-out both" }}
            className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-600 shadow-md"
          >
            <svg className="h-7 w-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>

          <h1
            style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.1s" }}
            className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white md:text-4xl"
          >
            Welcome to{" "}
            <span className="text-teal-600 dark:text-teal-400">
              KUK Tech Notes
            </span>
          </h1>

          <p
            style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.2s" }}
            className="mt-2 text-slate-600 dark:text-slate-400"
          >
            Login to access your study resources
          </p>
        </div>

        <div
          style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.3s" }}
          className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            onClick={handleGoogleSignIn}
            disabled={busy}
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-full border-2 border-slate-200 bg-white py-3 font-semibold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-teal-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>

            {busy ? "Connecting..." : "Continue with Google"}
          </button>

          <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            <p>By signing in, you agree to our Terms & Conditions</p>
          </div>
        </div>

        <p
          style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.4s" }}
          className="mt-6 text-center"
        >
          <Link
            href="/"
            className="text-sm font-medium text-teal-600 hover:underline dark:text-teal-400"
          >
            ← Back to Home
          </Link>
        </p>
      </div>
    </main>
  );
}
