
import multer from "multer";
import type { RequestHandler } from "express";

import {
  uploadFileToFirebase,
  deleteFirebaseFile,
  type StorageVisibility,
} from "../services/storage/firebaseStorage.service";

interface FirebaseUploadOptions {
  folder: string;
  visibility: StorageVisibility;
  maxImageSizeMB?: number;
  maxPdfSizeMB?: number;
  allowedMimeTypes?: string[];
}

const DEFAULT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const createFirebaseUpload = (
  options: FirebaseUploadOptions
) => {
  const {
    folder,
    visibility,
    maxImageSizeMB = 5,
    maxPdfSizeMB = 10,
    allowedMimeTypes = DEFAULT_MIME_TYPES,
  } = options;

  const parser = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxPdfSizeMB * 1024 * 1024,
    },
  });

  const persistFiles = (
    middleware: RequestHandler
  ): RequestHandler => {
    return (req, res, next) => {
      middleware(req, res, async (error?: unknown) => {
        if (error) {
          return next(error);
        }

        const files: Express.Multer.File[] = [];

        if (req.file) {
          files.push(req.file);
        }

        if (Array.isArray(req.files)) {
          files.push(...req.files);
        } else if (req.files && typeof req.files === "object") {
          Object.values(req.files).forEach((group) => {
            files.push(...group);
          });
        }

        const uploadedPaths: string[] = [];

        try {
          for (const file of files) {
            if (!allowedMimeTypes.includes(file.mimetype)) {
              throw new Error(
                `Unsupported file type: ${file.mimetype}`
              );
            }

            if (
              file.mimetype.startsWith("image/") &&
              file.size > maxImageSizeMB * 1024 * 1024
            ) {
              throw new Error(
                `Image exceeds the ${maxImageSizeMB} MB limit.`
              );
            }

            const result = await uploadFileToFirebase({
              buffer: file.buffer,
              originalName: file.originalname,
              mimeType: file.mimetype,
              folder,
              visibility,
            });

            uploadedPaths.push(result.storagePath);

            // Preserve compatibility with existing controllers.
            (file as any).path =
              result.downloadUrl ?? result.storagePath;

            (file as any).storagePath =
              result.storagePath;

            (file as any).visibility =
              result.visibility;

            (file as any).downloadUrl =
              result.downloadUrl;
          }

          next();
        } catch (uploadError) {
          // Clean up files already uploaded in this request.
          await Promise.allSettled(
            uploadedPaths.map((filePath) =>
              deleteFirebaseFile(filePath)
            )
          );

          next(uploadError);
        }
      });
    };
  };

  return {
    single: (fieldName: string): RequestHandler =>
      persistFiles(parser.single(fieldName)),

    array: (
      fieldName: string,
      maxCount?: number
    ): RequestHandler =>
      persistFiles(parser.array(fieldName, maxCount)),

    fields: (
      fields: multer.Field[]
    ): RequestHandler =>
      persistFiles(parser.fields(fields)),
  };
};

export default createFirebaseUpload;
