
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { basename } from "node:path";
import { z } from "zod";

import { DocumentType } from "../generated";
import { prisma } from "../config/prisma";

import type { AgentTransitActor } from "../types/agent-transit.types";
import { ApiError } from "../utils/ApiError";
import {
  uploadToSupabase,
  deleteFromSupabase,
} from "../services/supabase-storage.service";
import agentTransitService from "../services/agent-transit.service";

// Express Request is already augmented by the application's auth middleware.
// Keep this as Request because the global user property is optional.
type AuthenticatedRequest = Request;

type AsyncHandler = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

const asyncHandler = (handler: AsyncHandler): RequestHandler =>
  (req, res, next) => {
    void handler(req, res, next).catch(next);
  };

/**
 * Ensures the request has an authenticated user.
 * This also allows TypeScript to safely access user properties.
 */
const getAuthenticatedUser = (req: AuthenticatedRequest) => {
  const user = req.user;

  if (!user) {
    throw new ApiError(401, "Authentication required.");
  }

  return user;
};

const actorFrom = (req: AuthenticatedRequest): AgentTransitActor => {
  const user = getAuthenticatedUser(req);

  return {
    id: user.id,
    role: String(user.role),
    permissions: user.permissions.map((permission) => String(permission)),
  };
};

const documentTypeSchema = z.nativeEnum(DocumentType);

async function saveUploadedDocument(
  req: AuthenticatedRequest,
  target: { agentTransitId: string } | { agentTransitItemId: string },
  res: Response,
) {
  const user = getAuthenticatedUser(req);

  const file = req.file;

  if (!file) {
    throw new ApiError(400, "Select a document to upload.");
  }

  const parsedType = documentTypeSchema.safeParse(
    req.body?.type || "OTHER",
  );

  if (!parsedType.success) {
    throw new ApiError(400, "Select a valid document type.");
  }

  const remarks =
    typeof req.body?.remarks === "string"
      ? req.body.remarks.trim()
      : "";

  if (remarks.length > 1000) {
    throw new ApiError(
      400,
      "Document remarks cannot exceed 1,000 characters.",
    );
  }

  // Prevent client-supplied path segments from being persisted.
  const originalName = basename(file.originalname).slice(0, 255);

  // Upload the file to the existing Supabase Storage bucket.
  const storedFile = await uploadToSupabase(file);

  try {
    const document = await prisma.document.create({
      data: {
        type: parsedType.data,
        fileName: originalName,
        originalName,
        fileUrl: storedFile.fileUrl,
        publicId: storedFile.publicId,
        mimeType: file.mimetype,
        fileSize: file.size,
        remarks: remarks || null,
        ...target,
        uploadedById: user.id,
      },
      include: {
        uploadedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Agent Transit document uploaded successfully.",
      data: document,
    });
  } catch (error) {
    // Clean up the Supabase file if database creation fails.
    try {
      await deleteFromSupabase(storedFile.publicId);
    } catch (cleanupError) {
      console.error(
        "Failed to clean up Supabase object after Document insert failure:",
        cleanupError,
      );
    }

    throw error;
  }
}

const agentTransitDocumentController = {
  uploadParentDocument: asyncHandler(async (req, res) => {
    const transitId = String(req.params.id || "");

    if (!transitId) {
      throw new ApiError(400, "Agent Transit ID is required.");
    }

    // Confirms that the authenticated user can access this transit.
    await agentTransitService.findById(
      transitId,
      actorFrom(req),
    );

    await saveUploadedDocument(
      req,
      { agentTransitId: transitId },
      res,
    );
  }),

  uploadItemDocument: asyncHandler(async (req, res) => {
    const itemId = String(req.params.itemId || "");

    if (!itemId) {
      throw new ApiError(400, "Agent Transit item ID is required.");
    }

    const item = await prisma.agentTransitItem.findUnique({
      where: { id: itemId },
      select: {
        id: true,
        agentTransitId: true,
      },
    });

    if (!item) {
      throw new ApiError(404, "Agent Transit item not found.");
    }

    // Re-check access through the parent transit.
    await agentTransitService.findById(
      item.agentTransitId,
      actorFrom(req),
    );

    await saveUploadedDocument(
      req,
      { agentTransitItemId: item.id },
      res,
    );
  }),
};

export default agentTransitDocumentController;
