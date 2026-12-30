
import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/admin";

import { subjectsData } from "@/lib/resources";

import {
  BLOCK_DATABASE_PATH,
  BLOCK_RESOURCE_DATABASE_PATH,
  type ManagedBlock,
  type ManagedBlockResource,
  type ResourceStatus,
} from "@/lib/resource-manager";

export const dynamic = "force-dynamic";

const ADMIN_EMAIL = "sakibmirza.05.17@gmail.com";

// ---------------------------------------------
// COMMON HELPERS
// ---------------------------------------------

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

function cleanString(value: unknown, maxLength = 200): string {
  return typeof value === "string"
    ? value.trim().slice(0, maxLength)
    : "";
}

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidBlockInput(value: Record<string, unknown>) {
  return (
    cleanString(value.title, 150).length > 0 &&
    cleanString(value.subjectId, 200).length > 0 &&
    (value.description === undefined ||
      typeof value.description === "string")
  );
}

function isValidBlockResourceInput(
  value: Record<string, unknown>
) {
  const title = cleanString(value.title, 200);
  const type = cleanString(value.type, 60);
  const typeLabel = cleanString(value.typeLabel, 80);
  const url = cleanString(value.url, 2000);
  const content = cleanString(value.content, 20000);

  return (
    title.length > 0 &&
    type.length > 0 &&
    typeLabel.length > 0 &&
    cleanString(value.subjectId, 200).length > 0 &&
    cleanString(value.blockId, 200).length > 0 &&
    (url.length === 0 || isValidUrl(url)) &&
    (url.length > 0 || content.length > 0)
  );
}

async function subjectExists(subjectId: string) {
  const staticSubjects = Object.values(subjectsData).flat();

  if (staticSubjects.some((subject) => subject.id === subjectId)) {
    return true;
  }

  const snapshot = await adminDb
    .ref("managedSubjects")
    .child(subjectId)
    .get();

  return snapshot.exists();
}

// ---------------------------------------------
// GET: FETCH ALL BLOCKS AND RESOURCES
// ---------------------------------------------

export async function GET(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const [blocksSnapshot, resourcesSnapshot] = await Promise.all([
      adminDb.ref(BLOCK_DATABASE_PATH).get(),
      adminDb.ref(BLOCK_RESOURCE_DATABASE_PATH).get(),
    ]);

    const blocksData = blocksSnapshot.val() || {};
    const resourcesData = resourcesSnapshot.val() || {};

    const blocks: ManagedBlock[] = Object.entries(blocksData).map(
      ([id, value]) => ({
        ...(value as Omit<ManagedBlock, "id">),
        id,
      })
    );

    const resources: ManagedBlockResource[] = Object.entries(
      resourcesData
    ).map(([id, value]) => ({
      ...(value as Omit<ManagedBlockResource, "id">),
      id,
    }));

    blocks.sort((a, b) => (a.order || 0) - (b.order || 0));
    resources.sort((a, b) => (a.order || 0) - (b.order || 0));

    return NextResponse.json(
      { blocks, resources },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("[ADMIN BLOCKS GET ERROR]", error);
    return errorResponse(error);
  }
}

// ---------------------------------------------
// POST: CREATE BLOCK OR BLOCK RESOURCE
// ---------------------------------------------

export async function POST(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const body = await request.json();

    // CREATE BLOCK
    if (body?.kind === "block") {
      const block = body.block;

      if (
        !block ||
        typeof block !== "object" ||
        Array.isArray(block) ||
        !isValidBlockInput(block)
      ) {
        return NextResponse.json(
          { error: "Please provide valid block details." },
          { status: 400 }
        );
      }

      const subjectId = cleanString(block.subjectId, 200);

      if (!(await subjectExists(subjectId))) {
        return NextResponse.json(
          { error: "Selected subject was not found." },
          { status: 404 }
        );
      }

      const now = Date.now();
      const blockRef = adminDb.ref(BLOCK_DATABASE_PATH).push();

      const newBlock: ManagedBlock = {
        id: blockRef.key!,
        subjectId,
        title: cleanString(block.title, 150),
        description: cleanString(block.description, 500),
        order:
          typeof block.order === "number" &&
          Number.isFinite(block.order)
            ? block.order
            : now,
        status: "draft",
        createdAt: now,
        updatedAt: now,
      };

      await blockRef.set(newBlock);

      return NextResponse.json({
        success: true,
        block: newBlock,
        message: "Block created as draft successfully.",
      });
    }

    // CREATE RESOURCE
    if (body?.kind === "resource") {
      const resource = body.resource;

      if (
        !resource ||
        typeof resource !== "object" ||
        Array.isArray(resource) ||
        !isValidBlockResourceInput(resource)
      ) {
        return NextResponse.json(
          { error: "Please provide valid resource details." },
          { status: 400 }
        );
      }

      const subjectId = cleanString(resource.subjectId, 200);
      const blockId = cleanString(resource.blockId, 200);

      if (!(await subjectExists(subjectId))) {
        return NextResponse.json(
          { error: "Selected subject was not found." },
          { status: 404 }
        );
      }

      const blockSnapshot = await adminDb
        .ref(BLOCK_DATABASE_PATH)
        .child(blockId)
        .get();

      if (
        !blockSnapshot.exists() ||
        blockSnapshot.val()?.subjectId !== subjectId
      ) {
        return NextResponse.json(
          { error: "Selected block was not found in this subject." },
          { status: 404 }
        );
      }

      const now = Date.now();

      const resourceRef = adminDb
        .ref(BLOCK_RESOURCE_DATABASE_PATH)
        .push();

      const resourceUrl = cleanString(resource.url, 2000);
      const resourceContent = cleanString(resource.content, 20000);

      const newResource: ManagedBlockResource = {
        id: resourceRef.key!,
        subjectId,
        blockId,
        title: cleanString(resource.title, 200),
        type: cleanString(resource.type, 60),
        typeLabel: cleanString(resource.typeLabel, 80),
        ...(resourceUrl ? { url: resourceUrl } : {}),
        ...(resourceContent ? { content: resourceContent } : {}),
        status: "draft",
        createdAt: now,
        updatedAt: now,
        publishedAt: null,
        order:
          typeof resource.order === "number" &&
          Number.isFinite(resource.order)
            ? resource.order
            : now,
      };

      await resourceRef.set(newResource);

      return NextResponse.json({
        success: true,
        resource: newResource,
        message: "Resource saved as draft successfully.",
      });
    }

    return NextResponse.json(
      { error: "Invalid item type." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[ADMIN BLOCKS POST ERROR]", error);
    return errorResponse(error);
  }
}

// ---------------------------------------------
// PATCH: UPDATE, PUBLISH, UNPUBLISH OR DELETE
// ---------------------------------------------

export async function PATCH(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const body = await request.json();

    const kind = cleanString(body?.kind, 20);
    const id = cleanString(body?.id, 200);
    const action = cleanString(body?.action, 30);

    if (
      !id ||
      !["block", "resource"].includes(kind) ||
      !["update", "publish", "unpublish", "delete"].includes(action)
    ) {
      return NextResponse.json(
        { error: "Valid item type, ID and action are required." },
        { status: 400 }
      );
    }

    const isBlock = kind === "block";

    const databasePath = isBlock
      ? BLOCK_DATABASE_PATH
      : BLOCK_RESOURCE_DATABASE_PATH;

    const itemRef = adminDb.ref(databasePath).child(id);

    const snapshot = await itemRef.get();

    if (!snapshot.exists()) {
      return NextResponse.json(
        { error: "Item not found." },
        { status: 404 }
      );
    }

    const existing = snapshot.val();
    const now = Date.now();

    // -----------------------------------------
    // DELETE BLOCK OR RESOURCE
    // -----------------------------------------

    if (action === "delete") {
      if (isBlock) {
        const resourcesRef = adminDb.ref(
          BLOCK_RESOURCE_DATABASE_PATH
        );

        // Read resources without orderByChild index dependency.
        const resourceSnapshot = await resourcesRef.get();

        const updates: Record<string, null> = {
          [`${BLOCK_DATABASE_PATH}/${id}`]: null,
        };

        if (resourceSnapshot.exists()) {
          const resources = resourceSnapshot.val();

          Object.entries(resources).forEach(
            ([resourceId, value]) => {
              const resource =
                value as ManagedBlockResource;

              if (resource?.blockId === id) {
                updates[
                  `${BLOCK_RESOURCE_DATABASE_PATH}/${resourceId}`
                ] = null;
              }
            }
          );
        }

        // Atomic deletion of block and matching resources.
        await adminDb.ref().update(updates);
      } else {
        await itemRef.remove();
      }

      return NextResponse.json({
        success: true,
        message: isBlock
          ? "Block and associated resources deleted."
          : "Resource deleted successfully.",
      });
    }

    // -----------------------------------------
    // PUBLISH / UNPUBLISH
    // -----------------------------------------

    if (action === "publish" || action === "unpublish") {
      const status: ResourceStatus =
        action === "publish" ? "published" : "draft";

      const updates: Record<string, unknown> = {
        status,
        updatedAt: now,
      };

      if (!isBlock) {
        updates.publishedAt =
          status === "published" ? now : null;
      }

      await itemRef.update(updates);

      return NextResponse.json({
        success: true,
        message:
          status === "published"
            ? "Item published successfully."
            : "Item moved to drafts successfully.",
      });
    }

    // -----------------------------------------
    // UPDATE BLOCK
    // -----------------------------------------

    const updates = body?.updates;

    if (
      !updates ||
      typeof updates !== "object" ||
      Array.isArray(updates)
    ) {
      return NextResponse.json(
        { error: "Valid updates are required." },
        { status: 400 }
      );
    }

    if (isBlock) {
      const title =
        updates.title !== undefined
          ? cleanString(updates.title, 150)
          : cleanString(existing.title, 150);

      const description =
        updates.description !== undefined
          ? cleanString(updates.description, 500)
          : cleanString(existing.description, 500);

      if (!title) {
        return NextResponse.json(
          { error: "Block title is required." },
          { status: 400 }
        );
      }

      await itemRef.update({
        title,
        description,
        updatedAt: now,
        ...(typeof updates.order === "number" &&
        Number.isFinite(updates.order)
          ? { order: updates.order }
          : {}),
      });

      return NextResponse.json({
        success: true,
        message: "Block updated successfully.",
      });
    }

    // -----------------------------------------
    // UPDATE RESOURCE
    // -----------------------------------------

    const merged = {
      ...existing,
      ...updates,
    };

    if (
      merged.subjectId !== existing.subjectId ||
      merged.blockId !== existing.blockId ||
      !isValidBlockResourceInput(merged)
    ) {
      return NextResponse.json(
        { error: "Please provide valid resource updates." },
        { status: 400 }
      );
    }

    const resourceUrl = cleanString(merged.url, 2000);
    const resourceContent = cleanString(merged.content, 20000);

    await itemRef.update({
      title: cleanString(merged.title, 200),
      type: cleanString(merged.type, 60),
      typeLabel: cleanString(merged.typeLabel, 80),
      url: resourceUrl || null,
      content: resourceContent || null,
      updatedAt: now,
      ...(typeof updates.order === "number" &&
      Number.isFinite(updates.order)
        ? { order: updates.order }
        : {}),
    });

    return NextResponse.json({
      success: true,
      message: "Resource updated successfully.",
    });
  } catch (error) {
    console.error("[ADMIN BLOCKS PATCH ERROR]", error);
    return errorResponse(error);
  }
}
