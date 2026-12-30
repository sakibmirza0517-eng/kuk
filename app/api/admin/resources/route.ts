import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/admin";

import {
  isValidSemesterId,
  type SemesterId,
} from "@/lib/resource-manager";

import type { SearchResource } from "@/lib/resources";

export const dynamic = "force-dynamic";

const ADMIN_EMAIL = "sakibmirza.05.17@gmail.com";

type ResourceStatus = "draft" | "published";

interface ManagedResource extends SearchResource {
  status: ResourceStatus;
  createdAt: number;
  updatedAt: number;
  publishedAt?: number | null;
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

function isValidResource(
  resource: Record<string, unknown>
): boolean {
  const validTypes = ["notes", "syllabus", "pyqs"];

  return (
    typeof resource.title === "string" &&
    resource.title.trim().length > 0 &&
    typeof resource.type === "string" &&
    validTypes.includes(resource.type) &&
    typeof resource.subjectId === "string" &&
    resource.subjectId.trim().length > 0 &&
    typeof resource.subjectName === "string" &&
    resource.subjectName.trim().length > 0 &&
    typeof resource.subjectCode === "string" &&
    resource.subjectCode.trim().length > 0 &&
    typeof resource.semester === "string" &&
    isValidSemesterId(resource.semester) &&
    typeof resource.semesterName === "string" &&
    typeof resource.branch === "string" &&
    typeof resource.year === "string" &&
    typeof resource.url === "string" &&
    isValidDriveUrl(resource.url)
  );
}

function isValidDriveUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());

    return (
      url.protocol === "https:" &&
      (
        url.hostname === "drive.google.com" ||
        url.hostname === "docs.google.com"
      )
    );
  } catch {
    return false;
  }
}

// GET: Fetch all managed resources for admin
export async function GET(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const snapshot = await adminDb
      .ref("managedResources")
      .get();

    const data = snapshot.val() || {};

    const resources: ManagedResource[] = Object.entries(data).map(
      ([id, value]) => ({
        ...(value as Omit<ManagedResource, "id">),
        id,
      })
    );

    resources.sort(
      (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)
    );

    return NextResponse.json(
      { resources },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    return errorResponse(error);
  }
}

// POST: Create a new resource as draft
export async function POST(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const body = await request.json();

    const resource = body?.resource ?? body;

    if (
      !resource ||
      typeof resource !== "object" ||
      !isValidResource(resource)
    ) {
      return NextResponse.json(
        { error: "Please provide valid resource details." },
        { status: 400 }
      );
    }

    const now = Date.now();

    const resourceRef = adminDb
      .ref("managedResources")
      .push();

    const newResource: ManagedResource = {
      id: resourceRef.key!,
      title: resource.title.trim(),
      type: resource.type as SearchResource["type"],
      typeLabel:
        typeof resource.typeLabel === "string"
          ? resource.typeLabel
          : resource.type,
      subjectId: resource.subjectId.trim(),
      subjectName: resource.subjectName.trim(),
      subjectCode: resource.subjectCode.trim(),
      semester: resource.semester as SemesterId,
      semesterName: resource.semesterName.trim(),
      branch: resource.branch.trim(),
      year: resource.year.trim(),
      url: resource.url.trim(),
      status: "draft",
      createdAt: now,
      updatedAt: now,
      publishedAt: null,
    };

    await resourceRef.set(newResource);

    return NextResponse.json({
      success: true,
      resource: newResource,
      message: "Resource saved as draft successfully.",
    });
  } catch (error) {
    return errorResponse(error);
  }
}

// PATCH: Update, publish, unpublish or delete a resource
export async function PATCH(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const body = await request.json();

    const id =
      typeof body?.id === "string" ? body.id.trim() : "";

    const action =
      typeof body?.action === "string" ? body.action : "";

    if (!id || !action) {
      return NextResponse.json(
        { error: "Resource ID and action are required." },
        { status: 400 }
      );
    }

    const resourceRef = adminDb
      .ref("managedResources")
      .child(id);

    const snapshot = await resourceRef.get();

    if (!snapshot.exists()) {
      return NextResponse.json(
        { error: "Resource not found." },
        { status: 404 }
      );
    }

    const existingResource = snapshot.val() as ManagedResource;
    const now = Date.now();

    // Delete resource
    if (action === "delete") {
      await resourceRef.remove();

      return NextResponse.json({
        success: true,
        message: "Resource deleted successfully.",
      });
    }

    // Publish resource
    if (action === "publish") {
      await resourceRef.update({
        status: "published",
        publishedAt: now,
        updatedAt: now,
      });

      return NextResponse.json({
        success: true,
        message: "Resource published successfully.",
      });
    }

    // Unpublish resource
    if (action === "unpublish") {
      await resourceRef.update({
        status: "draft",
        publishedAt: null,
        updatedAt: now,
      });

      return NextResponse.json({
        success: true,
        message: "Resource moved to drafts successfully.",
      });
    }

    // Update resource details
    if (action === "update") {
      const updates = body?.updates;

      if (
        !updates ||
        typeof updates !== "object" ||
        Array.isArray(updates)
      ) {
        return NextResponse.json(
          { error: "Valid resource updates are required." },
          { status: 400 }
        );
      }

      const updatedResource = {
        ...existingResource,
        ...updates,
        id,
      };

      if (!isValidResource(updatedResource)) {
        return NextResponse.json(
          { error: "Please provide valid updated resource details." },
          { status: 400 }
        );
      }

      const safeUpdates: Partial<ManagedResource> = {
        title: updatedResource.title.trim(),
        type: updatedResource.type,
        typeLabel: updatedResource.typeLabel,
        subjectId: updatedResource.subjectId.trim(),
        subjectName: updatedResource.subjectName.trim(),
        subjectCode: updatedResource.subjectCode.trim(),
        semester: updatedResource.semester,
        semesterName: updatedResource.semesterName.trim(),
        branch: updatedResource.branch.trim(),
        year: updatedResource.year.trim(),
        url: updatedResource.url.trim(),
        updatedAt: now,
      };

      await resourceRef.update(safeUpdates);

      return NextResponse.json({
        success: true,
        message: "Resource updated successfully.",
        resource: {
          ...existingResource,
          ...safeUpdates,
        },
      });
    }

    return NextResponse.json(
      { error: "Invalid action." },
      { status: 400 }
    );
  } catch (error) {
    return errorResponse(error);
  }
}