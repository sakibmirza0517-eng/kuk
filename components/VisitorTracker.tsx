
"use client";

import { useEffect } from "react";
import {
  onValue,
  onDisconnect,
  ref,
  set,
  remove,
  serverTimestamp,
} from "firebase/database";
import { database } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";

export default function VisitorTracker() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    let visitorId = "";

    try {
      visitorId = sessionStorage.getItem("kuk_visitor_id") || "";

      if (!visitorId) {
        visitorId = crypto.randomUUID();
        sessionStorage.setItem("kuk_visitor_id", visitorId);
      }
    } catch {
      visitorId = crypto.randomUUID();
    }

    const connectedRef = ref(database, ".info/connected");
    const visitorRef = ref(database, `presence/${visitorId}`);

    let cancelled = false;

    const unsubscribe = onValue(connectedRef, async (snapshot) => {
      if (cancelled || snapshot.val() !== true) return;

      try {
        await onDisconnect(visitorRef).remove();

        if (cancelled) return;

        await set(visitorRef, {
          visitorId,
          uid: user?.uid || null,
          name: user?.displayName || "Anonymous Visitor",
          email: user?.email || "",
          photo: user?.photoURL || "",
          connectedAt: serverTimestamp(),
          lastSeen: serverTimestamp(),
        });
      } catch (error) {
        console.error("Visitor tracking error:", error);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
      remove(visitorRef).catch((error) => {
        console.error("Visitor cleanup error:", error);
      });
    };
  }, [user, loading]);

  return null;
}
