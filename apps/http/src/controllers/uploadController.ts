import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../utils/authRequest";
import { AppError } from "../utils/errorHandler";
import { fileTypeFromBuffer } from "file-type";
import { ALLOWED_IMAGE_MIME_TYPE } from "../middleware/uploadMiddleware";
import { Response } from "express";
import axios from "axios";
import FormData from "form-data";
import {
  PutObjectCommand,
  GetObjectCommand,
  S3ServiceException,
} from "@aws-sdk/client-s3";
import pLimit from "p-limit";
import prisma from "@repo/db";
import { r2 } from "../utils/r2";
import { imageQueue } from "../queues/imageQueues";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import path from "path";
import crypto from "crypto";
import { z } from "zod";

const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

const uploadIdsSchema = z.array(z.uuid()).max(10);

function isStoragePermissionError(error: unknown): error is S3ServiceException {
  return (
    error instanceof S3ServiceException &&
    (error.$metadata.httpStatusCode === 401 || error.$metadata.httpStatusCode === 403)
  );
}

function storageUnavailable(
  operation: "read" | "write",
  error?: S3ServiceException,
) {
  if (error) {
    console.error("R2 rejected a photo storage request", {
      operation,
      code: error.name,
      httpStatusCode: error.$metadata.httpStatusCode,
      requestId: error.$metadata.requestId,
    });
  }
  return new AppError("Photo storage is temporarily unavailable.", 503);
}

export const uploads = asyncHandler(async (req: AuthRequest, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length) throw new AppError("Select photos to upload.", 400);

  const userId = req.userId!;
  const room = await prisma.room.findFirst({
    where: { roomCode: req.params.roomCode as string, ownerId: userId },
    select: { id: true },
  });
  if (!room) throw new AppError("Only the room owner can upload photos.", 403);

  let uploadIds: string[] = [];
  if (req.body?.uploadIds !== undefined) {
    try {
      uploadIds = uploadIdsSchema.parse(JSON.parse(req.body.uploadIds));
      if (
        uploadIds.length !== files.length ||
        new Set(uploadIds).size !== files.length
      ) {
        throw new Error("The photos must each have a distinct upload ID.");
      }
    } catch {
      throw new AppError("Invalid photo upload IDs.", 400);
    }
  }

  const verificationStarted = performance.now();
  const photos = await Promise.all(
    files.map(async (file, index) => {
      const type = await fileTypeFromBuffer(file.buffer);
      if (!type || !ALLOWED_IMAGE_MIME_TYPE.has(type.mime)) {
        throw new AppError(
          `Unsupported or invalid image: ${file.originalname}.`,
          400,
        );
      }

      const uploadId = uploadIds[index];
      // Include the content so a retry can never overwrite a different photo.
      const id = uploadId
        ? crypto
            .createHash("sha256")
            .update(
              JSON.stringify([room.id, userId, uploadId, file.originalname]),
            )
            .update(file.buffer)
            .digest("hex")
        : crypto.randomUUID();

      return {
        uploadId,
        buffer: file.buffer,
        image: {
          id,
          originalName: file.originalname,
          mimeType: type.mime,
          size: file.size,
          roomId: room.id,
          uploadedById: userId,
          storageKey: `${id}.${type.ext}`,
        },
      };
    }),
  );
  const verificationMs = performance.now() - verificationStarted;

  const lookupStarted = performance.now();
  const existing = uploadIds.length
    ? await prisma.image.findMany({
        where: { id: { in: photos.map(({ image }) => image.id) } },
        select: { id: true, status: true },
      })
    : [];
  const lookupMs = performance.now() - lookupStarted;
  const existingStatuses = new Map(
    existing.map(({ id, status }) => [id, status]),
  );

  const storageStarted = performance.now();
  const limit = pLimit(3);
  const storageResults = await Promise.allSettled(
    photos.map((photo) =>
      limit(async () => {
        if (existingStatuses.has(photo.image.id)) return;

        await r2.send(
          new PutObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME,
            Key: photo.image.storageKey,
            Body: photo.buffer,
            ContentType: photo.image.mimeType,
          }),
        );
      }),
    ),
  );
  const storageMs = performance.now() - storageStarted;

  const stored = storageResults.map((result) => result.status === "fulfilled");
  const accepted = photos.filter((_, index) => stored[index]);
  if (accepted.length === 0) {
    const denied = storageResults.find(
      (result) =>
        result.status === "rejected" && isStoragePermissionError(result.reason),
    );
    throw storageUnavailable(
      "write",
      denied?.status === "rejected" ? denied.reason : undefined,
    );
  }

  const dbStarted = performance.now();
  const newImages = accepted
    .filter(({ image }) => !existingStatuses.has(image.id))
    .map(({ image }) => image);
  if (newImages.length) {
    await prisma.image.createMany({ data: newImages, skipDuplicates: true });
  }
  const dbMs = performance.now() - dbStarted;

  const queueStarted = performance.now();
  // A prior write can succeed even if its queue acknowledgement was lost.
  const toQueue = accepted.filter(({ image }) => {
    const status = existingStatuses.get(image.id);
    return status === undefined || status === "PROCESSING";
  });
  if (toQueue.length) {
    await imageQueue.addBulk(
      toQueue.map(({ image }) => ({
        name: "process-image",
        data: { imageId: image.id },
        opts: {
          jobId: image.id,
          attempts: 3,
          backoff: { type: "exponential", delay: 2000 },
        },
      })),
    );
  }
  const queueMs = performance.now() - queueStarted;

  const timing = [
    "dimensions;dur=" + res.locals.imageDimensionsMs?.toFixed(1),
    "verification;dur=" + verificationMs.toFixed(1),
    "r2;dur=" + storageMs.toFixed(1),
    "postgres;dur=" + (lookupMs + dbMs).toFixed(1),
    "redis;dur=" + queueMs.toFixed(1),
  ];
  if (res.locals.imageDimensionsMs === undefined) timing.shift();
  res.setHeader("Server-Timing", timing.join(", "));
  res.status(201).json({
    success: true,
    count: accepted.length,
    images: accepted.map(({ uploadId, image }) => ({
      id: image.id,
      uploadId,
      imageUrl: image.storageKey,
      sizeBytes: image.size,
      mimeType: image.mimeType,
    })),
    errors: photos.flatMap(({ uploadId, image }, index) =>
      stored[index]
        ? []
        : [
            {
              uploadId,
              message: `Could not store ${image.originalName}. Try again.`,
            },
          ],
    ),
  });
});

export const selfieUpload = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    if (!req.file) {
      throw new AppError("Missing input field", 400);
    }
    const detectedType = await fileTypeFromBuffer(req.file.buffer);
    if (!detectedType || !ALLOWED_IMAGE_MIME_TYPE.has(detectedType.mime)) {
      throw new AppError("unsupported or invalid image type", 400);
    }
    const roomCode = req.params.roomCode as string;
    const room = await prisma.room.findUnique({
      where: {
        roomCode,
      },
    });
    if (!room) {
      throw new AppError("room does not exist", 404);
    }
    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    const aiResponse = await axios.post(`${aiServiceUrl}/analyze`, form, {
      headers: form.getHeaders(),
    });
    const faces = aiResponse.data.faces;
    if (faces.length === 0) {
      throw new AppError("No face detected", 400);
    }

    if (faces.length > 1) {
      throw new AppError(
        "Multiple faces detected. Upload a clear selfie.",
        400,
      );
    }

    const safeName = `${crypto.randomUUID()}.${detectedType.ext}`;
    try {
      await r2.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: safeName,
          Body: req.file.buffer,
          ContentType: detectedType.mime,
        }),
      );
    } catch (error) {
      if (isStoragePermissionError(error)) throw storageUnavailable("write", error);
      throw error;
    }
    const imageUrl = `${process.env.R2_PUBLIC_URL}/${safeName}`;
    const selfie = await prisma.selfie.create({
      data: {
        userId: req.userId!,
        roomId: room.id,
        imageUrl: imageUrl,
      },
    });

    const face = faces[0];
    const vector = `[${face.embedding.join(",")}]`;
    const selfieEmbed = await prisma.$executeRaw`INSERT INTO "SelfieEmbedding"
    ("id","selfieId","embedding","modelVersion","createdAt")
    VALUES (
        gen_random_uuid(),
        ${selfie.id},
         ${vector}::vector,
        'insightface_v1',
        NOW()
      )
    `;
    const matches: any = await prisma.$queryRaw`
      SELECT
        i.id,
        i."storageKey",
        i."originalName",
        fe.embedding <=> ${vector}::vector AS distance
      FROM "FaceEmbedding" fe
      JOIN "DetectedFace" df
        ON df.id = fe."faceId"
      JOIN "Image" i
        ON i.id = df."imageId"
      WHERE i."roomId" = ${room.id}
      ORDER BY distance ASC
      LIMIT 20
      `;
    const filtered = matches.filter((match: any) => match.distance < 0.7);
    const results = filtered.map((match: any) => ({
      id: match.id,
      originalName: match.originalName,
      distance: match.distance,
      imageUrl: `${process.env.R2_PUBLIC_URL}/${match.storageKey}`,
    }));
    if (filtered.length === 0) {
      throw new AppError("no matching faces found", 404);
    }
    res.status(200).json({
      success: true,
      msg: results,
    });
  },
);

export const getPresignedUrls = asyncHandler(async (req: AuthRequest, res: Response) => {
  const roomCode = req.params.roomCode as string;
  const { files } = req.body;

  if (!files || !Array.isArray(files) || files.length === 0) {
    throw new AppError("Files metadata list is required", 400);
  }

  const room = await prisma.room.findFirst({
    where: {
      roomCode,
      ownerId: req.userId!,
    },
  });

  if (!room) {
    throw new AppError("Only room owner can upload photos", 403);
  }

  const urls = await Promise.all(
    files.map(async (file: { filename: string; mimeType: string }) => {
      const ext = path.extname(file.filename) || ".jpg";
      const safeName = `${crypto.randomUUID()}${ext}`;

      const command = new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: safeName,
        ContentType: file.mimeType,
      });

      const url = await getSignedUrl(r2 as any, command as any, { expiresIn: 3600 });

      return {
        filename: file.filename,
        storageKey: safeName,
        url,
      };
    })
  );

  res.status(200).json({
    success: true,
    urls,
  });
});

export const confirmUploads = asyncHandler(async (req: AuthRequest, res: Response) => {
  const roomCode = req.params.roomCode as string;
  const { files } = req.body;

  if (!files || !Array.isArray(files) || files.length === 0) {
    throw new AppError("Files confirmation list is required", 400);
  }

  const room = await prisma.room.findFirst({
    where: {
      roomCode,
      ownerId: req.userId!,
    },
  });

  if (!room) {
    throw new AppError("Only room owner can upload photos", 403);
  }

  const limit = pLimit(5);
  const createdImages = await Promise.all(
    files.map((file: { storageKey: string; originalName: string; size: number; mimeType: string }) =>
      limit(async () => {
        const image = await prisma.image.create({
          data: {
            uploadedById: req.userId!,
            originalName: file.originalName,
            mimeType: file.mimeType,
            size: file.size,
            roomId: room.id,
            storageKey: file.storageKey,
            status: "PROCESSING",
          },
        });

        await imageQueue.add(
          "process-image",
          {
            imageId: image.id,
          },
          {
            attempts: 3,
            backoff: {
              type: "exponential",
              delay: 2000,
            },
          }
        );

        return {
          id: image.id,
          storageKey: image.storageKey,
        };
      })
    )
  );

  res.status(201).json({
    success: true,
    count: createdImages.length,
    images: createdImages,
  });
});

export const getFile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const storageKey = req.params.storageKey as string;

  const command = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: storageKey,
  });

  try {
    const object = await r2.send(command);

    if (!object.Body) {
      throw new AppError("File body is empty", 404);
    }

    res.setHeader("Content-Type", object.ContentType || "image/jpeg");
    res.setHeader("Content-Disposition", `attachment; filename="${storageKey}"`);
    res.setHeader("Cache-Control", "public, max-age=31536000");

    (object.Body as any).pipe(res);
  } catch (error) {
    if (error instanceof S3ServiceException && error.name === "NoSuchKey") {
      throw new AppError("File not found", 404);
    }
    if (isStoragePermissionError(error)) throw storageUnavailable("read", error);
    throw error;
  }
});

