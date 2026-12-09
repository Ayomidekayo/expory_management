import type { RequestHandler } from "express";
import multer from "multer";

import { ApiError } from "../utils/ApiError";

const allowedMimeTypes = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new Error("Unsupported document type. Upload PDF, JPG, PNG, DOC, DOCX, XLS or XLSX."));
      return;
    }
    callback(null, true);
  },
});

// Convert Multer errors into the API's normal 400 response instead of exposing
// them as generic server errors.
export const agentTransitDocumentUpload: RequestHandler = (req, res, next) => {
  parser.single("file")(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        next(new ApiError(400, "Document exceeds the 20 MB upload limit."));
        return;
      }
      next(new ApiError(400, error.message));
      return;
    }

    next(new ApiError(400, error instanceof Error ? error.message : "Document upload failed."));
  });
};
