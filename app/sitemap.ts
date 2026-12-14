
import type { MetadataRoute } from "next";

const BASE_URL = "https://kuk-azure.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPages = [
    "",
    "/search",
    "/contact",
    "/cse",
    "/me",
    "/ee",
    "/ce",
    "/ece",
  ];

  return publicPages.map((page) => ({
    url: `${BASE_URL}${page}`,
    lastModified: new Date(),
    changeFrequency: page === "" ? "weekly" : "monthly",
    priority: page === "" ? 1 : 0.7,
  }));
}
