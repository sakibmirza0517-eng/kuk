import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import type { SearchResource } from "@/lib/resources";
import { isValidSemesterId } from "@/lib/resource-manager";

export const dynamic = "force-dynamic";

type StoredResource = SearchResource & {
  status?: string;
  createdAt?: number;
  updatedAt?: number;
  publishedAt?: number | null;
};

export async function GET() {
  try {
    const snapshot = await adminDb.ref("managedResources").get();
    const data = snapshot.val() || {};

    const resources = Object.entries(data)
      .map(([id, value]) => ({
        ...(value as StoredResource),
        id,
      }))
      .filter(
        (resource) =>
          resource.status === "published" &&
          typeof resource.title === "string" &&
          typeof resource.url === "string" &&
          typeof resource.subjectName === "string" &&
          typeof resource.subjectId === "string" &&
          typeof resource.subjectCode === "string" &&
          typeof resource.semesterName === "string" &&
          typeof resource.branch === "string" &&
          typeof resource.year === "string" &&
          isValidSemesterId(resource.semester) &&
          ["notes", "syllabus", "pyqs"].includes(resource.type)
      )
      .map((resource) => ({
        id: resource.id,
        title: resource.title,
        type: resource.type,
        typeLabel: resource.typeLabel,
        subjectId: resource.subjectId,
        subjectName: resource.subjectName,
        subjectCode: resource.subjectCode,
        semester: resource.semester,
        semesterName: resource.semesterName,
        branch: resource.branch,
        year: resource.year,
        url: resource.url,
      }));

    return NextResponse.json(
      { resources },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public resources API error:", error);

    return NextResponse.json(
      { error: "Unable to load resources." },
      { status: 500 }
    );
  }
}