
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";
import { isValidSemesterId } from "@/lib/resource-manager";
import type { ManagedSubject } from "@/lib/resource-manager";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await adminDb.ref("managedSubjects").get();
    const data = snapshot.val() || {};

    const subjects = Object.entries(data)
      .map(([id, value]) => {
        const subject = value as Partial<ManagedSubject>;

        return {
          id,
          name: subject.name,
          code: subject.code,
          semester: subject.semester,
          semesterName: subject.semesterName,
          branch: subject.branch,
          year: subject.year,
        };
      })
      .filter(
        (subject) =>
          typeof subject.name === "string" &&
          subject.name.trim().length > 0 &&
          typeof subject.code === "string" &&
          subject.code.trim().length > 0 &&
          typeof subject.semester === "string" &&
          isValidSemesterId(subject.semester) &&
          typeof subject.semesterName === "string" &&
          typeof subject.branch === "string" &&
          typeof subject.year === "string"
      )
      .sort((a, b) => {
        const semesterA = Number(a.semester.replace("sem", ""));
        const semesterB = Number(b.semester.replace("sem", ""));

        return (
          semesterA - semesterB ||
          a.name.localeCompare(b.name)
        );
      });

    return NextResponse.json(
      { subjects },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public subjects API error:", error);

    return NextResponse.json(
      { error: "Unable to load subjects." },
      { status: 500 }
    );
  }
}
