import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../utils/authRequest";
import { AppError } from "../utils/errorHandler";
import { fileTypeFromBuffer } from "file-type";
import { ALLOWED_IMAGE_MIME_TYPE } from "../middleware/uploadMiddleware";
import { Response } from "express";
import axios from "axios";
import FormData from "form-data";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import pLimit from "p-limit";
import prisma from "@repo/db";
import { r2 } from "../utils/r2";
import { imageQueue } from "../queues/imageQueues";

const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";

export const uploads = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
    throw new AppError("Missing input field", 400);
  }
  const roomCode = req.params.roomCode as string;
  const files = req.files as Express.Multer.File[];

  const room = await prisma.room.findFirst({
    where: {
      roomCode,
      ownerId: req.userId!,
    },
  });

  if (!room) {
    throw new AppError("Only room owner can upload photos", 403);
  }

  const limit = pLimit(3);
  const uploadedImages = await Promise.all(
    files.map((file) =>
      limit(async () => {
        const detectedType = await fileTypeFromBuffer(file.buffer);

        if (!detectedType || !ALLOWED_IMAGE_MIME_TYPE.has(detectedType.mime)) {
          throw new AppError("unsupported or invalid image type", 400);
        }

        // const form = new FormData();

        // form.append("file", file.buffer, {
        //   filename: file.originalname,
        //   contentType: detectedType.mime,
        // });
        // let faces = [];
        // try {
        //   const aiResponse = await axios.post(
        //     "http://127.0.0.1:8000/analyze",
        //     form,
        //     {
        //       headers: form.getHeaders(),
        //     },
        //   );

        //   faces = Array.isArray(aiResponse.data.faces)
        //     ? aiResponse.data.faces
        //     : [];

        //   if (faces.length === 0) {
        //     return {
        //       skipped: true,
        //       filename: file.originalname,
        //       reason: "No faces detected",
        //     };
        //   }
        // } catch (error) {
        //   return {
        //     skipped: true,
        //     filename: file.originalname,
        //     reason: "Ai processing failed",
        //   };
        // }

        const safeName = `${crypto.randomUUID()}.${detectedType.ext}`;

        await r2.send(
          new PutObjectCommand({
            Bucket: process.env.R2_BUCKET_NAME,
            Key: safeName,
            Body: file.buffer,
            ContentType: file.mimetype,
          }),
        );

        const imageUrl = `${safeName}`;
        // let image: Awaited<ReturnType<typeof prisma.image.create>>;
        // await prisma.$transaction(async (tx) => {
        //   image = await tx.image.create({
        //     data: {
        //       uploadedById: req.userId!,
        //       originalName: file.originalname,
        //       mimeType: detectedType.mime,
        //       size: file.size,
        //       roomId: room.id,
        //       storageKey: imageUrl,
        //     },
        //   });
        //   //   for (const face of faces) {
        //   //     const detectedFace = await tx.detectedFace.create({
        //   //       data: {
        //   //         imageId: image.id,
        //   //         boundingBox: face.boundingBox,
        //   //         faceIndex: face.faceIndex,
        //   //         detectionScore: face.detectionScore,
        //   //       },
        //   //     });
        //   //     if (!Array.isArray(face.embedding)) {
        //   //       continue;
        //   //     }
        //   //     const vector = `[${face.embedding.join(",")}]`;

        //   //     await tx.$executeRaw`
        //   //     INSERT INTO "FaceEmbedding"
        //   //     ("id", "faceId", "embedding", "modelVersion", "createdAt")
        //   //     VALUES (
        //   //       gen_random_uuid(),
        //   //       ${detectedFace.id},
        //   //       ${vector}::vector,
        //   //       'insightface_v1',
        //   //       NOW()
        //   //     )
        //   //   `;
        //   //   }

        //   await imageQueue.add("process-image", {
        //     imageId: image.id,
        //   });
        // });
        const image = await prisma.image.create({
          data: {
            uploadedById: req.userId!,
            originalName: file.originalname,
            mimeType: detectedType.mime,
            size: file.size,
            roomId: room.id,
            storageKey: safeName,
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
          },
        );

        return {
          id: image!.id,
          imageUrl,
          sizeBytes: file.size,
          mimeType: detectedType.mime,
          // facesDetected: faces.length,
        };
      }),
    ),
  );

  res.status(201).json({
    success: true,
    count: uploadedImages.length,
    images: uploadedImages,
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
    await r2.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: safeName,
        Body: req.file.buffer,
        ContentType: detectedType.mime,
      }),
    );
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
