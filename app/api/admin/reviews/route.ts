
import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/admin";

const ADMIN_EMAIL = "sakibmirza.05.17@gmail.com";

async function verifyAdmin(request: NextRequest) {
  const token = request.headers
    .get("authorization")
    ?.replace(/^Bearer\s+/i, "");

  if (!token) throw new Error("Unauthorized");

  const decoded = await adminAuth.verifyIdToken(token);

  if (decoded.email !== ADMIN_EMAIL) {
    throw new Error("Forbidden");
  }

  return decoded;
}

export async function GET(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const snapshot = await adminDb.ref("reviews").get();

    const reviews = Object.entries(snapshot.val() || {}).map(
      ([id, value]) => ({
        id,
        ...(value as Record<string, unknown>),
      })
    );

    reviews.sort(
      (a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)
    );

    return NextResponse.json({ reviews });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Request failed";

    return NextResponse.json(
      { error: message },
      { status: message === "Forbidden" ? 403 : 401 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await verifyAdmin(request);

    const { id, action } = await request.json();

    if (
      typeof id !== "string" ||
      !id ||
      !["approve", "reject", "delete"].includes(action)
    ) {
      return NextResponse.json(
        { error: "Invalid review action." },
        { status: 400 }
      );
    }

    const reviewRef = adminDb.ref(`reviews/${id}`);
    const snapshot = await reviewRef.get();

    if (!snapshot.exists()) {
      return NextResponse.json(
        { error: "Review not found." },
        { status: 404 }
      );
    }

    if (action === "delete") {
      await reviewRef.remove();
    } else {
      await reviewRef.update({
        status: action === "approve" ? "approved" : "rejected",
        moderatedAt: Date.now(),
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Request failed";

    return NextResponse.json(
      { error: message },
      { status: message === "Forbidden" ? 403 : 401 }
    );
  }
}
