
import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/admin";

import {
  BLOCK_DATABASE_PATH,
  BLOCK_RESOURCE_DATABASE_PATH,
  type ManagedBlock,
  type ManagedBlockResource,
} from "@/lib/resource-manager";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function getValues<T>(value: Record<string, T> | null): T[] {
  if (!value || typeof value !== "object") {
    return [];
  }

  return Object.values(value);
}

export async function GET(request: NextRequest) {
  try {
    const subjectId = request.nextUrl.searchParams.get("subjectId");

    const [blocksSnapshot, resourcesSnapshot] = await Promise.all([
      adminDb.ref(BLOCK_DATABASE_PATH).get(),
      adminDb.ref(BLOCK_RESOURCE_DATABASE_PATH).get(),
    ]);

    const allBlocks = getValues<ManagedBlock>(blocksSnapshot.val());
    const allResources = getValues<ManagedBlockResource>(
      resourcesSnapshot.val()
    );

    // Students can only see published blocks.
    let blocks = allBlocks.filter(
      (block) =>
        block &&
        block.status === "published" &&
        (!subjectId || block.subjectId === subjectId)
    );

    // Sort blocks by their configured order.
    blocks.sort((a, b) => {
      const orderDifference = (a.order ?? 0) - (b.order ?? 0);

      if (orderDifference !== 0) return orderDifference;

      return (a.createdAt ?? 0) - (b.createdAt ?? 0);
    });

    const publishedBlockIds = new Set(blocks.map((block) => block.id));

    // Resources must be published and belong to a published block.
    let resources = allResources.filter(
      (resource) =>
        resource &&
        resource.status === "published" &&
        publishedBlockIds.has(resource.blockId) &&
        resource.subjectId === resourceSubjectId(resource.blockId, blocks)
    );

    // Sort resources by their configured order.
    resources.sort((a, b) => {
      const orderDifference = (a.order ?? 0) - (b.order ?? 0);

      if (orderDifference !== 0) return orderDifference;

      return (a.createdAt ?? 0) - (b.createdAt ?? 0);
    });

    return NextResponse.json(
      {
        success: true,
        blocks,
        resources,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public blocks API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load blocks and resources.",
        blocks: [],
        resources: [],
      },
      { status: 500 }
    );
  }
}

function resourceSubjectId(
  blockId: string,
  blocks: ManagedBlock[]
): string | undefined {
  return blocks.find((block) => block.id === blockId)?.subjectId;
}
