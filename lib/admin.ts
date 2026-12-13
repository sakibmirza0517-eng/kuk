import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getDatabase } from "firebase-admin/database";
import type { ServiceAccount } from "firebase-admin";

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

if (!serviceAccountJson) {
  throw new Error("Missing FIREBASE_SERVICE_ACCOUNT environment variable");
}

const serviceAccount = JSON.parse(serviceAccountJson) as ServiceAccount;

// Handle escaped newline characters in the private key
if (serviceAccount.privateKey) {
  serviceAccount.privateKey = serviceAccount.privateKey.replace(/\\n/g, "\n");
}

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount),
        databaseURL:
          process.env.FIREBASE_DATABASE_URL ||
          "https://kuk-notes-a48c1-default-rtdb.firebaseio.com",
      });

export const adminAuth = getAuth(app);
export const adminDb = getDatabase(app);