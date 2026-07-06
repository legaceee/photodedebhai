process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
import path from "path";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });
import { Worker } from "bullmq";
import { redis } from "../utils/redis";
import FormData from "form-data";
import prisma from "@repo/db";
import { AppError } from "../utils/errorHandler";
import { r2 } from "../utils/r2";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import axios from "axios";

type Face = {
  boundingBox: any;
  faceIndex: number;
  detectionScore: number;
  embedding: number[];
};
console.log(process.env.DATABASE_URL);
const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
const worker = new Worker(
  "process-image",
  async (job) => {
    console.log("worker started");
    let faces: Face[] = [];
    const { imageId } = job.data;
    try {
      const image = await prisma.image.findUnique({
        where: {
          id: imageId,
        },
      });
      if (!image) {
        throw new AppError("image not found", 404);
      }
      await prisma.image.update({
        where: {
          id: imageId,
        },
        data: {
          status: "PROCESSING",
        },
      });
      const object = await r2.send(
        new GetObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: image.storageKey,
        }),
      );
      const chunks: Buffer[] = [];
      if (!object.Body) {
        throw new Error("Image body missing");
      }
      for await (const chunk of object.Body as any) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);
      const form = new FormData();
      form.append("file", buffer, {
        filename: image.originalName,
        contentType: image.mimeType,
      });
      try {
        const aiResponse = await axios.post(
          `${aiServiceUrl}/analyze`,
          form,
          {
            headers: form.getHeaders(),
          },
        );
        faces = Array.isArray(aiResponse.data.faces)
          ? aiResponse.data.faces
          : [];
        if (faces.length === 0) {
          await prisma.image.update({
            where: {
              id: imageId,
            },
            data: {
              status: "READY",
            },
          });
          return {
            skipped: true,
            filename: image.originalName,
            reason: "No faces detected",
          };
        }
      } catch (error) {
        await prisma.image.update({
          where: {
            id: imageId,
          },
          data: {
            status: "FAILED",
          },
        });
        throw error;
      }
      await prisma.$transaction(async (tx) => {
        for (const face of faces) {
          const detectedFace = await tx.detectedFace.create({
            data: {
              imageId: image.id,
              boundingBox: face.boundingBox,
              faceIndex: face.faceIndex,
              detectionScore: face.detectionScore,
            },
          });
          if (!Array.isArray(face.embedding)) {
            continue;
          }
          const vector = `[${face.embedding.join(",")}]`;
          await tx.$executeRaw`
        INSERT INTO "FaceEmbedding"
        ("id","faceId","embedding","modelVersion","createdAt")
        VALUES(
          gen_random_uuid(),
          ${detectedFace.id},
          ${vector}::vector,
          'insightface_v1',
          NOW()
        )`;
        }
      });
      await prisma.image.update({
        where: {
          id: imageId,
        },
        data: {
          status: "READY",
        },
      });
    } catch (error) {
      await prisma.image.update({
        where: {
          id: imageId,
        },
        data: {
          status: "FAILED",
        },
      });

      throw error;
    }
  },
  { connection: redis, concurrency: 2 },
);
worker.on("ready", () => {
  console.log("worker ready");
});
worker.on("completed", (job) => {
  console.log("Completed:", job.id);
});
worker.on("failed", (job, err) => {
  console.error("Failed:", job?.id, err);
});
