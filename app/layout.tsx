
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

import Navbar from "@/components/Navbar";
import VisitorTracker from "@/components/VisitorTracker";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KUK Tech Notes",
  description:
    "Kurukshetra University B.Tech Study Resources, Notes, Syllabus and Previous Year Question Papers.",
  verification: {
    google: "0_vfKKyTXEE715PuhJf0pEBeoV8lm1xwOkaVgfbMaJs",
  },
};

const themeScript = `
(function () {
  try {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    const shouldUseDark =
      savedTheme === "dark" ||
      (savedTheme !== "light" && prefersDark);

    document.documentElement.classList.toggle("dark", shouldUseDark);
  } catch (error) {
    document.documentElement.classList.remove("dark");
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script
          id="theme-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>

      <body className={inter.className}>
        <AuthProvider>
          <VisitorTracker />
          <Navbar />
          {children}
          <Analytics />
        </AuthProvider>
      </body>
    </html>
  );
}
