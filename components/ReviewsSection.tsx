
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";

type Review = {
    id: string;
    name: string;
    photo?: string;
    rating: number;
    message: string;
    createdAt: number;
};

function Stars({
    value,
    interactive = false,
    onChange,
}: {
    value: number;
    interactive?: boolean;
    onChange?: (value: number) => void;
}) {
    return (
        <div className="flex items-center gap-1" aria-label={`${value} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) =>
                interactive ? (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onChange?.(star)}
                        aria-label={`Give ${star} stars`}
                        aria-pressed={value === star}
                        className={`text-2xl transition-all duration-200 hover:scale-125 ${star <= value
                                ? "text-[#f8bd35]"
                                : "text-slate-300 dark:text-slate-600"
                            }`}
                    >
                        ★
                    </button>
                ) : (
                    <span
                        key={star}
                        className={`inline-block transition-transform duration-300 ${star <= value
                                ? "text-[#f8bd35] hover:scale-125"
                                : "text-slate-300 dark:text-slate-600"
                            }`}
                    >
                        ★
                    </span>
                )
            )}
        </div>
    );
}

export default function ReviewsSection() {
    const { user, signInWithGoogle } = useAuth();

    const sectionRef = useRef<HTMLElement | null>(null);

    const [reviews, setReviews] = useState<Review[]>([]);
    const [rating, setRating] = useState(5);
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [visible, setVisible] = useState(false);

    // Reveal animation when the section enters the viewport.
    useEffect(() => {
        const section = sectionRef.current;

        if (!section) return;

        if (!("IntersectionObserver" in window)) {
            setVisible(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            {
                threshold: 0.12,
            }
        );

        observer.observe(section);

        return () => observer.disconnect();
    }, []);

    // Load only admin-approved reviews.
    useEffect(() => {
        let active = true;

        async function loadReviews() {
            try {
                const response = await fetch("/api/reviews", {
                    cache: "no-store",
                });

                const data = await response.json();

                if (active && response.ok) {
                    setReviews(data.reviews || []);
                }
            } catch (error) {
                console.error("Could not load reviews:", error);
            }
        }

        void loadReviews();

        return () => {
            active = false;
        };
    }, []);

    const average = useMemo(() => {
        if (!reviews.length) return "—";

        return (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            reviews.length
        ).toFixed(1);
    }, [reviews]);

    async function submitReview(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();
        setStatus("");

        if (!user) {
            try {
                await signInWithGoogle();
                setStatus(
                    "You are signed in. Please submit your review again."
                );
            } catch {
                setStatus("Sign-in was not completed. Please try again.");
            }
            return;
        }

        setSubmitting(true);

        try {
            const idToken = await user.getIdToken();

            const response = await fetch("/api/reviews", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    idToken,
                    rating,
                    message,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Could not submit review.");
            }

            setMessage("");
            setRating(5);
            setStatus(
                data.message ||
                "Review submitted! It will appear after admin approval."
            );
        } catch (error) {
            setStatus(
                error instanceof Error
                    ? error.message
                    : "Could not submit review."
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section
            id="student-reviews"
            ref={sectionRef}
            className="relative overflow-hidden bg-white py-16 dark:bg-[#101923] sm:py-20"
        >
            {/* Decorative background */}
            <div className="pointer-events-none absolute -left-32 top-20 h-72 w-72 rounded-full bg-[#f8bd35]/10 blur-3xl" />

            <div className="pointer-events-none absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-[#123b73]/10 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-4 md:px-6">
                {/* Section heading */}
                <div
                    className={`flex flex-col justify-between gap-6 sm:flex-row sm:items-end ${visible
                            ? "translate-y-0 opacity-100"
                            : "translate-y-8 opacity-0"
                        } transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none`}
                >
                    <div>
                        <div className="inline-flex items-center gap-2 border border-[#f8bd35]/50 bg-[#fff9e9] px-3 py-2 dark:bg-[#f8bd35]/10">
                            <span className="h-2 w-2 rounded-full bg-[#f8bd35]" />
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#a36b12] dark:text-[#f8bd35]">
                                Student voices
                            </p>
                        </div>

                        <h2 className="mt-4 text-3xl font-black tracking-tight text-[#123b73] dark:text-white sm:text-4xl">
                            What Students
                            <span className="text-[#c18a19] dark:text-[#f8bd35]">
                                {" "}
                                Say
                            </span>
                        </h2>

                        <p className="mt-3 max-w-lg text-sm leading-7 text-slate-500 dark:text-slate-400">
                            Real experiences and feedback from the KUK Tech Notes
                            community.
                        </p>
                    </div>

                    {/* Rating summary */}
                    <div className="flex items-center gap-4 border border-slate-200 bg-[#f8fafc] px-5 py-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#123b73] text-xl font-black text-white">
                            {average}
                        </div>

                        <div>
                            <Stars value={Math.round(Number(average) || 0)} />

                            <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                Based on {reviews.length} approved{" "}
                                {reviews.length === 1 ? "review" : "reviews"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Review cards */}
                {reviews.length > 0 ? (
                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {reviews.slice(0, 6).map((review, index) => (
                            <article
                                key={review.id}
                                style={{
                                    transitionDelay: visible
                                        ? `${index * 120}ms`
                                        : "0ms",
                                }}
                                className={`group relative flex flex-col overflow-hidden border border-slate-200 bg-[#f8fafc] p-6 shadow-sm transition-all duration-700 ease-out hover:-translate-y-2 hover:border-[#e2b64c] hover:shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:hover:border-[#f8bd35]/60 motion-reduce:transform-none motion-reduce:transition-none ${visible
                                        ? "translate-y-0 opacity-100"
                                        : "translate-y-10 opacity-0"
                                    }`}
                            >
                                {/* Gold top accent */}
                                <div className="absolute left-0 top-0 h-1 w-0 bg-[#f8bd35] transition-all duration-500 group-hover:w-full" />

                                <div className="flex items-center justify-between">
                                    <Stars value={review.rating} />

                                    <span className="text-3xl font-black leading-none text-[#123b73]/10 dark:text-white/10">
                                        ”
                                    </span>
                                </div>

                                <p className="mt-5 flex-1 text-sm leading-7 text-slate-700 dark:text-slate-200">
                                    “{review.message}”
                                </p>

                                <div className="mt-6 flex items-center gap-3 border-t border-slate-200 pt-5 dark:border-slate-700">
                                    {review.photo ? (
                                        <img
                                            src={review.photo}
                                            alt=""
                                            loading="lazy"
                                            className="h-11 w-11 rounded-full border-2 border-[#f8bd35] object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#f8bd35] bg-[#123b73] text-base font-black text-white">
                                            {review.name.charAt(0).toUpperCase()}
                                        </div>
                                    )}

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-extrabold text-[#123b73] dark:text-white">
                                            {review.name}
                                        </p>

                                        <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            KUK Tech Notes Student
                                        </p>
                                    </div>

                                    <div className="ml-auto text-[#c18a19] dark:text-[#f8bd35]">
                                        <svg
                                            viewBox="0 0 24 24"
                                            className="h-5 w-5"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <path d="m5 12 4 4L19 6" />
                                        </svg>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div
                        className={`mt-10 border border-dashed border-slate-300 bg-[#f8fafc] px-6 py-12 text-center transition-all duration-700 dark:border-slate-700 dark:bg-slate-900 ${visible
                                ? "translate-y-0 opacity-100"
                                : "translate-y-6 opacity-0"
                            }`}
                    >
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#123b73] text-2xl text-white">
                            ★
                        </div>

                        <p className="mt-4 font-extrabold text-[#123b73] dark:text-white">
                            Be the first to share your feedback.
                        </p>

                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                            Approved student reviews will appear here.
                        </p>
                    </div>
                )}

                {/* Write review box */}
                <div
                    className={`relative mt-12 overflow-hidden border border-slate-200 bg-[#f8fafc] shadow-sm transition-all duration-700 dark:border-slate-700 dark:bg-slate-900 ${visible
                            ? "translate-y-0 opacity-100"
                            : "translate-y-8 opacity-0"
                        }`}
                >
                    {/* Top gold line */}
                    <div className="h-1.5 bg-gradient-to-r from-[#123b73] via-[#f8bd35] to-[#123b73]" />

                    <div className="p-5 sm:p-8">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#a36b12] dark:text-[#f8bd35]">
                                    Your experience matters
                                </p>

                                <h3 className="mt-2 text-2xl font-black text-[#123b73] dark:text-white">
                                    Write a Review
                                </h3>

                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    Share how KUK Tech Notes has helped with your studies.
                                </p>
                            </div>

                            <div className="hidden h-14 w-14 items-center justify-center rounded-xl bg-[#123b73] text-2xl text-[#f8bd35] sm:flex">
                                ★
                            </div>
                        </div>

                        <form onSubmit={submitReview} className="mt-7 max-w-3xl">
                            <label className="mb-3 block text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                                Your Rating
                            </label>

                            <Stars
                                value={rating}
                                interactive
                                onChange={setRating}
                            />

                            <label
                                htmlFor="review-message"
                                className="mb-2 mt-6 block text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200"
                            >
                                Your Feedback
                            </label>

                            <textarea
                                id="review-message"
                                value={message}
                                onChange={(event) => setMessage(event.target.value)}
                                minLength={10}
                                maxLength={600}
                                required
                                rows={4}
                                placeholder="How has KUK Tech Notes helped with your studies?"
                                className="w-full resize-y border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#123b73] focus:ring-2 focus:ring-[#123b73]/10 dark:border-slate-700 dark:bg-[#101923] dark:text-white dark:placeholder:text-slate-500"
                            />

                            <div className="mt-2 text-right text-[10px] text-slate-400">
                                {message.length}/600 characters
                            </div>

                            <div className="mt-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center gap-2 bg-[#123b73] px-7 py-3.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0b2b57] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {submitting ? (
                                        <>
                                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            {!user ? "Sign In & Submit" : "Submit for Approval"}
                                            <span>→</span>
                                        </>
                                    )}
                                </button>

                                {status && (
                                    <p
                                        role="status"
                                        aria-live="polite"
                                        className="text-sm font-medium text-slate-600 dark:text-slate-300"
                                    >
                                        {status}
                                    </p>
                                )}
                            </div>


                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
}
