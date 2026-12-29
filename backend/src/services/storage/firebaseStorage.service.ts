
import { randomUUID } from "crypto";
import path from "path";
import { storageBucket } from "../../config/firebase";

export type StorageVisibility = "public" | "private";

interface UploadFileInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder: string;
  visibility: StorageVisibility;
}

export interface StorageUploadResult {
  storagePath: string;
  downloadUrl?: string;
  originalName: string;
  contentType: string;
  size: number;
  visibility: StorageVisibility;
}

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const validateFolder = (folder: string): string => {
  const normalized = folder.replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");

  if (
    !normalized ||
    !/^[a-zA-Z0-9/_-]+$/.test(normalized) ||
    normalized.split("/").some(
      (segment) => !segment || segment === "." || segment === ".."
    )
  ) {
    throw new Error("Invalid storage folder.");
  }

  return normalized;
};

export const uploadFileToFirebase = async (
  input: UploadFileInput
): Promise<StorageUploadResult> => {
  const {
    buffer,
    originalName,
    mimeType,
    folder,
    visibility,
  } = input;

  if (!buffer || buffer.length === 0) {
    throw new Error("Cannot upload an empty file.");
  }

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error(`Unsupported file type: ${mimeType}`);
  }

  if (visibility !== "public" && visibility !== "private") {
    throw new Error("Invalid storage visibility.");
  }

  const safeFolder = validateFolder(folder);

  const sanitizedName = path.posix.basename(
    originalName.replace(/\\/g, "/")
  );

  const extension = path.posix.extname(sanitizedName).toLowerCase();

  const objectName = `${randomUUID()}${extension}`;
  const storagePath = `${safeFolder}/${objectName}`;

  const downloadToken =
    visibility === "public" ? randomUUID() : undefined;

  const file = storageBucket.file(storagePath);

  await file.save(buffer, {
    resumable: false,
    metadata: {
      contentType: mimeType,
      metadata: {
        originalName: sanitizedName,
        ...(downloadToken
          ? { firebaseStorageDownloadTokens: downloadToken }
          : {}),
      },
    },
  });

  const downloadUrl = downloadToken
    ? `https://firebasestorage.googleapis.com/v0/b/${storageBucket.name}/o/${encodeURIComponent(
        storagePath
      )}?alt=media&token=${downloadToken}`
    : undefined;

  return {
    storagePath,
    ...(downloadUrl ? { downloadUrl } : {}),
    originalName: sanitizedName,
    contentType: mimeType,
    size: buffer.length,
    visibility,
  };
};

export const deleteFirebaseFile = async (
  storagePath: string
): Promise<void> => {
  if (
    !storagePath ||
    storagePath.startsWith("/") ||
    storagePath.includes("..") ||
    storagePath.includes("://")
  ) {
    throw new Error("Invalid Firebase storage path.");
  }

  await storageBucket.file(storagePath).delete();
};
