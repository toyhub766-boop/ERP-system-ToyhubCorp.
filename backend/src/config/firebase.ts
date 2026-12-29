
import fs from "fs";
import path from "path";
import "dotenv/config";

import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";

const serviceAccountPath =
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH ||
  "./credentials/firebase-service-account.json";

const absolutePath = path.resolve(
  process.cwd(),
  serviceAccountPath
);

const serviceAccount = JSON.parse(
  fs.readFileSync(absolutePath, "utf8")
);

const firebaseApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert(serviceAccount),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      });

export const storageBucket = getStorage(firebaseApp).bucket();

export default firebaseApp;
