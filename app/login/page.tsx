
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
      <main className="min-h-screen flex items-center justify-center bg-[#f5f7fb] dark:bg-[#071426]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#123b73] dark:border-blue-400 border-t-transparent" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Checking your account...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#f5f7fb] px-4 py-12 dark:bg-[#071426]">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#123b73]/5 blur-3xl dark:bg-blue-500/10" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#f8bd35]/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">

        {/* Branding */}
        <div className="mb-8 text-center">
          <div
            style={{ animation: "fadeUp .5s ease-out both" }}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#123b73] text-[#f8bd35] shadow-xl shadow-[#123b73]/20"
          >
            <svg
              className="h-8 w-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.7"
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>

          <div
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#123b73]/10 bg-white px-3 py-1.5 text-[11px] font-bold tracking-widest text-[#123b73] dark:border-slate-700 dark:bg-[#0d1d33] dark:text-blue-300"
          >
            <span className="h-2 w-2 rounded-full bg-[#f8bd35]" />
            KURUKSHETRA UNIVERSITY
          </div>

          <h1
            style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.1s" }}
            className="text-3xl font-extrabold tracking-tight text-[#081f42] dark:text-white md:text-4xl"
          >
            Welcome to
            <span className="block mt-1 text-[#123b73] dark:text-[#f8bd35]">
              KUK Tech Notes
            </span>
          </h1>

          <p
            style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.2s" }}
            className="mt-3 text-sm sm:text-base leading-relaxed text-slate-500 dark:text-slate-400"
          >
            Your academic resources, all in one place.
          </p>
        </div>

        {/* Login Card */}
        <div
          style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.3s" }}
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-[#0d1d33] dark:shadow-black/20"
        >
          {/* Card heading */}
          <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-6 text-center dark:border-slate-800 dark:bg-[#102746]">
            <h2 className="text-xl font-extrabold text-[#081f42] dark:text-white">
              Student Login
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Sign in to continue to your study resources.
            </p>
          </div>

          <div className="p-6 sm:p-8">

            {/* Google Login */}
            <button
              onClick={handleGoogleSignIn}
              disabled={busy}
              className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-slate-200 bg-white px-5 py-3.5 font-bold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#123b73] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-[#142844] dark:text-white dark:hover:border-[#f8bd35]"
            >
              <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>

              {busy ? "Connecting to Google..." : "Continue with Google"}
            </button>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
              <span className="text-[10px] font-bold tracking-widest text-slate-400">
                SECURE SIGN IN
              </span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            </div>

            {/* Information */}
            <div className="flex items-start gap-3 rounded-xl border border-[#123b73]/10 bg-[#edf3fb] p-4 dark:border-slate-700 dark:bg-[#102746]">
              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-[#123b73] dark:text-[#f8bd35]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M12 11v5m0-9h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z"
                />
              </svg>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Use your Google account to access notes, syllabus,
                previous year questions and other study materials.
              </p>
            </div>

            <p className="mt-6 text-center text-xs leading-relaxed text-slate-400 dark:text-slate-500">
              By signing in, you agree to our Terms & Conditions.
            </p>
          </div>
        </div>

        {/* Back to Home */}
        <p
          style={{ animation: "fadeUp .6s ease-out both", animationDelay: "0.4s" }}
          className="mt-7 text-center"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#123b73] transition-colors hover:text-[#b98513] dark:text-blue-300 dark:hover:text-[#f8bd35]"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 12H5m7 7-7-7 7-7"
              />
            </svg>
            Back to Home
          </Link>
        </p>

        <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-600">
          © {new Date().getFullYear()} KUK Tech Notes
        </p>
      </div>
    </main>
  );
}
