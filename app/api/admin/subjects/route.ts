
import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/admin";
import {
  getSemesterName,
  isValidSemesterId,
  type SemesterId,
} from "@/lib/resource-manager";

export const dynamic = "force-dynamic";

const ADMIN_EMAIL = "sakibmirza.05.17@gmail.com";

interface ManagedSubject {
  id: string;
  name: string;
  code: string;
  semester: SemesterId;
  semesterName: string;
  branch: string;
  year: string;
  createdAt: number;
  updatedAt: number;
}

async function verifyAdmin(request: NextRequest) {
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!token) {
    throw new Error("Unauthorized");
  }

  const decoded = await adminAuth.verifyIdToken(token);

  if (decoded.email !== ADMIN_EMAIL) {
    throw new Error("Forbidden");
  }
}

function errorResponse(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Request failed";

  const status =
    message === "Unauthorized"
      ? 401
      : message === "Forbidden"
        ? 403
        : 500;

  return NextResponse.json({ error: message }, { status });
}

// Get admin-managed subjects.
export async function GET(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const snapshot = await adminDb.ref("managedSubjects").get();
    const data = snapshot.val() || {};

    const subjects: ManagedSubject[] = Object.entries(data).map(
      ([id, value]) => ({
        id,
        ...(value as Omit<ManagedSubject, "id">),
      })
    );

    subjects.sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({ subjects });
  } catch (error) {
    return errorResponse(error);
  }
}

// Create a new subject.
export async function POST(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const body = await request.json();

    const name =
      typeof body?.name === "string" ? body.name.trim() : "";

    const code =
      typeof body?.code === "string"
        ? body.code.trim().toUpperCase()
        : "";

    const semesterValue =
      typeof body?.semester === "string"
        ? body.semester.trim()
        : "";

    const branch =
      typeof body?.branch === "string"
        ? body.branch.trim().toUpperCase()
        : "";

    const year =
      typeof body?.year === "string" ? body.year.trim() : "";

    if (
      !name ||
      !code ||
      !branch ||
      !year ||
      name.length > 100 ||
      code.length > 30 ||
      branch.length > 30 ||
      year.length > 50 ||
      !isValidSemesterId(semesterValue)
    ) {
      return NextResponse.json(
        { error: "Please provide valid subject details." },
        { status: 400 }
      );
    }

    const semester: SemesterId = semesterValue;

    const snapshot = await adminDb.ref("managedSubjects").get();

    const existing = Object.values(
      snapshot.val() || {}
    ) as ManagedSubject[];

    const duplicate = existing.some(
      (subject) =>
        subject.code.toLowerCase() === code.toLowerCase()
    );

    if (duplicate) {
      return NextResponse.json(
        { error: "A subject with this code already exists." },
        { status: 409 }
      );
    }

    const now = Date.now();
    const subjectRef = adminDb.ref("managedSubjects").push();

    const subject: ManagedSubject = {
      id: subjectRef.key!,
      name,
      code,
      semester,
      semesterName: getSemesterName(semester),
      branch,
      year,
      createdAt: now,
      updatedAt: now,
    };

    await subjectRef.set(subject);

    return NextResponse.json({
      success: true,
      subject,
      message: "Subject created successfully.",
    });
  } catch (error) {
    return errorResponse(error);
  }
}

// Delete an admin-created subject and all its managed resources.
export async function DELETE(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";

    if (!id || id.includes("/") || id.includes(".") || id.includes("#") || id.includes("$") || id.includes("[") || id.includes("]")) {
      return NextResponse.json(
        { error: "A valid subject ID is required." },
        { status: 400 }
      );
    }

    const subjectRef = adminDb.ref(`managedSubjects/${id}`);
    const subjectSnapshot = await subjectRef.get();

    if (!subjectSnapshot.exists()) {
      return NextResponse.json(
        { error: "Subject not found or already deleted." },
        { status: 404 }
      );
    }

    const resourcesSnapshot = await adminDb
      .ref("managedResources")
      .get();

    const resources = resourcesSnapshot.val() || {};

    const updates: Record<string, null> = {
      [`managedSubjects/${id}`]: null,
    };

    let deletedResourceCount = 0;

    for (const [resourceId, resource] of Object.entries(resources)) {
      const item = resource as { subjectId?: string };

      if (item?.subjectId === id) {
        updates[`managedResources/${resourceId}`] = null;
        deletedResourceCount++;
      }
    }

    // Apply all deletions together.
    await adminDb.ref().update(updates);

    return NextResponse.json({
      success: true,
      message: "Subject and associated resources deleted successfully.",
      deletedResourceCount,
    });
  } catch (error) {
    console.error("Delete subject error:", error);
    return errorResponse(error);
  }
}
