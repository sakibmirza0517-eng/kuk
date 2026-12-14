
"use client";

import { useState } from "react";
import Link from "next/link";
import emailjs from "@emailjs/browser";
import { database } from "@/lib/firebase";
import { ref as dbRef, push, serverTimestamp } from "firebase/database";

const CLOUD_NAME = "p4546zb6";
const UPLOAD_PRESET = "UPLOAD_PRESET";

const SERVICE_ID = "service_l0qphyz";
const TEMPLATE_ID = "template_n9b3qsq";
const PUBLIC_KEY = "bopHCoZX8u_PwsfyH";

const uploadToCloudinary = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) throw new Error("Cloudinary upload failed");

  const data = await res.json();
  return data.secure_url;
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-[#123b73] focus:ring-2 focus:ring-[#123b73]/15 dark:border-slate-700 dark:bg-[#09182b] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#f8bd35] dark:focus:ring-[#f8bd35]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300";

function UploadIcon() {
  return (
    <svg
      className="mx-auto mb-3 h-11 w-11 text-[#123b73] dark:text-[#f8bd35]"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
        d="M7 16a4 4 0 0 1-.88-7.903A5 5 0 0 1 15.9 6L16 6a5 5 0 0 1 1 9.9M15 13l-3-3m0 0-3 3m3-3v12"
      />
    </svg>
  );
}

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    branch: "CSE",
    subject: "",
    message: "",
  });

  const [files, setFiles] = useState<File[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const downloadLinks: string[] = [];

      for (const file of files) {
        const url = await uploadToCloudinary(file);
        downloadLinks.push(`${file.name} → ${url}`);
      }

      try {
        await push(dbRef(database, "submissions"), {
          name: formData.name,
          email: formData.email,
          branch: formData.branch,
          subject: formData.subject,
          message: formData.message,
          fileLinks: downloadLinks,
          timestamp: serverTimestamp(),
        });
      } catch (dbErr) {
        console.error("Database save failed:", dbErr);
      }

      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          from_name: formData.name,
          from_email: formData.email,
          branch: formData.branch,
          subject: formData.subject,
          message: formData.message,
          file_names: files.length
            ? files.map((f) => f.name).join(", ")
            : "No files",
          file_links: downloadLinks.length
            ? downloadLinks.join("\n")
            : "No files uploaded",
        },
        PUBLIC_KEY
      );

      setSubmitted(true);

      setFormData({
        name: "",
        email: "",
        branch: "CSE",
        subject: "",
        message: "",
      });

      setFiles([]);
    } catch (err) {
      console.error("Error:", err);
      setError("Kuch galat ho gaya. Dobara try karo.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(Array.from(e.target.files || []));
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#f5f7fb] text-slate-900 dark:bg-[#071426] dark:text-slate-100">

      {/* Header */}
      <section className="relative overflow-hidden bg-[#081f42] text-white">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute bottom-[-120px] left-1/4 h-72 w-72 rounded-full bg-[#f8bd35]/10 blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16">

          <Link
            href="/"
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-blue-100 transition-colors hover:border-[#f8bd35] hover:text-[#f8bd35]"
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
                d="M10 19l-7-7m0 0 7-7m-7 7h18"
              />
            </svg>
            Back to Home
          </Link>

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-blue-100">
            <span className="h-2 w-2 rounded-full bg-[#f8bd35]" />
            CONNECT & CONTRIBUTE
          </div>

          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
            Contact &
            <span className="block mt-1 text-[#f8bd35]">
              Resource Submission
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-blue-100/80 sm:text-base md:text-lg">
            Have notes, PYQs or suggestions? Share them with us and help
            other Kurukshetra University students learn better.
          </p>

          <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold text-blue-100">
            <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-2">
              Notes & Study Material
            </span>
            <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-2">
              Previous Year Papers
            </span>
            <span className="rounded-lg border border-white/15 bg-white/10 px-3 py-2">
              Feedback & Suggestions
            </span>
          </div>
        </div>
      </section>

      {/* Main Form Section */}
      <section className="px-4 py-12 sm:px-6 md:py-16">
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">

          {/* Form Card */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0d1d33]">

            <div className="border-b border-slate-100 bg-slate-50/80 px-6 py-6 sm:px-8 dark:border-slate-800 dark:bg-[#102746]">
              <p className="mb-2 text-xs font-bold tracking-widest text-[#b98513] dark:text-[#f8bd35]">
                SUBMISSION FORM
              </p>

              <h2 className="text-xl font-extrabold text-[#081f42] dark:text-white sm:text-2xl">
                Share with KUK Tech Notes
              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Fill in the details below to submit your resources.
              </p>
            </div>

            <div className="p-5 sm:p-8">

              {submitted ? (
                <div className="py-10 text-center">
                  <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                    <svg
                      className="h-8 w-8"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>

                  <h2 className="mb-3 text-2xl font-extrabold text-[#081f42] dark:text-white">
                    Thank You!
                  </h2>

                  <p className="mx-auto mb-7 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    Your message and files have been sent successfully.
                    We will review your submission and update the resources
                    if appropriate.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-xl bg-[#123b73] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#081f42] dark:bg-[#f8bd35] dark:text-[#081f42] dark:hover:bg-amber-300"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">

                  {/* Name and Email */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className={labelClass}>
                        Your Name <span className="text-red-500">*</span>
                      </label>

                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="Enter your name"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className={labelClass}>
                        Email Address <span className="text-red-500">*</span>
                      </label>

                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="you@example.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Branch and Subject */}
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-branch" className={labelClass}>
                        Branch / Department
                      </label>

                      <select
                        id="contact-branch"
                        value={formData.branch}
                        onChange={(e) =>
                          setFormData({ ...formData, branch: e.target.value })
                        }
                        className={inputClass}
                      >
                        <option value="CSE">Computer Science (CSE)</option>
                        <option value="ME">Mechanical Engineering (ME)</option>
                        <option value="EE">Electrical Engineering (EE)</option>
                        <option value="CE">Civil Engineering (CE)</option>
                        <option value="ECE">Electronics & Communication (ECE)</option>
                        <option value="Other">Other / General Feedback</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className={labelClass}>
                        Subject / Topic <span className="text-red-500">*</span>
                      </label>

                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        placeholder="e.g. Uploading 2nd Year Notes"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label htmlFor="contact-files" className={labelClass}>
                      Upload Notes, PYQs or Documents
                    </label>

                    <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-5 text-center transition-colors hover:border-[#123b73] dark:border-slate-700 dark:bg-[#09182b] dark:hover:border-[#f8bd35] sm:p-7">

                      <input
                        id="contact-files"
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      <label
                        htmlFor="contact-files"
                        className="block cursor-pointer"
                      >
                        <UploadIcon />

                        <p className="text-sm font-bold text-[#123b73] dark:text-[#f8bd35]">
                          Click to select files
                        </p>

                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                          PDF, DOC, PPT and Images
                        </p>

                        <span className="mt-4 inline-flex rounded-lg bg-[#123b73] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#081f42] dark:bg-[#f8bd35] dark:text-[#081f42]">
                          Choose Files
                        </span>
                      </label>

                      {files.length > 0 && (
                        <div className="mt-6 border-t border-slate-200 pt-4 text-left dark:border-slate-700">
                          <div className="mb-3 flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                              Selected Files
                            </p>

                            <span className="rounded-full bg-[#edf3fb] px-2.5 py-1 text-xs font-bold text-[#123b73] dark:bg-[#162d4d] dark:text-blue-300">
                              {files.length} selected
                            </span>
                          </div>

                          <ul className="space-y-2">
                            {files.map((file, idx) => (
                              <li
                                key={`${file.name}-${idx}`}
                                className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-[#102746]"
                              >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#edf3fb] text-[#123b73] dark:bg-[#193354] dark:text-[#f8bd35]">
                                  <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.7"
                                      d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                                    />
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth="1.7"
                                      d="M14 2v6h6M8 13h8M8 17h8"
                                    />
                                  </svg>
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold text-slate-700 dark:text-slate-200">
                                    {file.name}
                                  </p>
                                  <p className="mt-1 text-[11px] text-slate-400">
                                    {(file.size / 1024).toFixed(1)} KB
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="contact-message" className={labelClass}>
                      Message / Google Drive Link{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Share your feedback, report missing syllabus, or add extra notes..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                    >
                      <svg
                        className="h-5 w-5 shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M12 9v4m0 4h.01M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0z"
                        />
                      </svg>
                      <p>{error}</p>
                    </div>
                  )}

                  {/* Submit */}
                  <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#123b73] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#123b73]/15 transition-all hover:-translate-y-0.5 hover:bg-[#081f42] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#f8bd35] dark:text-[#081f42] dark:shadow-none dark:hover:bg-amber-300 sm:w-auto"
                    >
                      {loading ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white dark:border-[#081f42]/30 dark:border-t-[#081f42]" />
                          Uploading & Sending...
                        </>
                      ) : (
                        <>
                          Send Message & Files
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
                              d="M5 12h14m-6-6 6 6-6 6"
                            />
                          </svg>
                        </>
                      )}
                    </button>

                    <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                      Your submission will be reviewed by the KUK Tech Notes team.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Side Information */}
          <aside className="space-y-5">

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1d33]">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf3fb] text-[#123b73] dark:bg-[#162d4d] dark:text-[#f8bd35]">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                    d="M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0z"
                  />
                </svg>
              </div>

              <h3 className="font-extrabold text-[#081f42] dark:text-white">
                What happens next?
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                We receive your submission, review the material and
                consider it for the website.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0d1d33]">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff7df] text-[#b98513] dark:bg-[#3b3018] dark:text-[#f8bd35]">
                <svg
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.7"
                    d="M17 20h5v-2a4 4 0 0 0-5-3.87M9 20H2v-2a4 4 0 0 1 7.5-1.73M16 3.13a4 4 0 0 1 0 7.75M8 3.13a4 4 0 0 0 0 7.75M12 14a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"
                  />
                </svg>
              </div>

              <h3 className="font-extrabold text-[#081f42] dark:text-white">
                Help fellow students
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Your notes and previous year papers can help other
                students prepare better for their exams.
              </p>
            </div>

            <div className="rounded-2xl bg-[#081f42] p-6 text-white">
              <p className="text-xs font-bold tracking-widest text-[#f8bd35]">
                KUK TECH NOTES
              </p>

              <h3 className="mt-3 text-lg font-extrabold">
                Built for students, by students.
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-blue-100/70">
                Making academic resources easier to find and access.
              </p>

              <Link
                href="/"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#f8bd35] hover:text-amber-300"
              >
                Explore Website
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
                    d="M5 12h14m-6-6 6 6-6 6"
                  />
                </svg>
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white px-4 py-7 dark:border-slate-800 dark:bg-[#09182b]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 sm:flex-row">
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
