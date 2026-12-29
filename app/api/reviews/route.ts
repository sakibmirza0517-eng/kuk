
import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await adminDb
      .ref("reviews")
      .orderByChild("status")
      .equalTo("approved")
      .get();

    const reviews = Object.entries(snapshot.val() || {}).map(
      ([id, value]) => {
        const review = value as {
          name?: string;
          photo?: string;
          rating?: number;
          message?: string;
          createdAt?: number;
        };

        return {
          id,
          name: review.name || "KUK Student",
          photo: review.photo || "",
          rating: review.rating || 5,
          message: review.message || "",
          createdAt: review.createdAt || 0,
        };
      }
    );

    reviews.sort((a, b) => b.createdAt - a.createdAt);

    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Reviews fetch error:", error);
    return NextResponse.json(
      { error: "Unable to load reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const idToken =
      typeof body.idToken === "string" ? body.idToken : "";
    const rating = Number(body.rating);
    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    if (!idToken) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Please select a rating from 1 to 5." },
        { status: 400 }
      );
    }

    if (message.length < 10 || message.length > 600) {
      return NextResponse.json(
        { error: "Review must be between 10 and 600 characters." },
        { status: 400 }
      );
    }

    const user = await adminAuth.verifyIdToken(idToken);

    const existing = await adminDb
      .ref("reviews")
      .orderByChild("uid")
      .equalTo(user.uid)
      .get();

    const alreadySubmitted = Object.values(existing.val() || {}).some(
      (item) => {
        const status = (item as { status?: string }).status;
        return status === "pending" || status === "approved";
      }
    );

    if (alreadySubmitted) {
      return NextResponse.json(
        { error: "You already have a pending or approved review." },
        { status: 409 }
      );
    }

    await adminDb.ref("reviews").push().set({
      uid: user.uid,
      name: (user.name || user.email?.split("@")[0] || "KUK Student").slice(
        0,
        60
      ),
      photo: user.picture || "",
      rating,
      message,
      status: "pending",
      createdAt: Date.now(),
    });

    return NextResponse.json({
      success: true,
      message: "Review submitted! It will appear after admin approval.",
    });
  } catch (error) {
    console.error("Review submission error:", error);

    return NextResponse.json(
      { error: "Review submission failed. Please try again." },
      { status: 500 }
    );
  }
}
