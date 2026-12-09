import path from "path";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(__dirname, "../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../../.env") });
import { Worker } from "bullmq";
import { redis } from "../utils/redis";
import FormData from "form-data";
import prisma from "@repo/db";
import { r2 } from "../utils/r2";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import axios from "axios";
import { randomUUID } from "crypto";

type Face = {
  boundingBox: { x: number; y: number; width: number; height: number };
  faceIndex: number;
  detectionScore: number;
  embedding: number[];
};

const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
const worker = new Worker<{ imageId: string }>(
  "process-image",
  async (job) => {
    const { imageId } = job.data;
    const started = performance.now();
    const queueMs = Math.max(0, Date.now() - job.timestamp);

    try {
      const image = await prisma.image.findUnique({ where: { id: imageId } });
      if (!image) throw new Error("Queued photo record is missing.");
      if (image.status === "READY") return;

      const r2Started = performance.now();
      const object = await r2.send(
        new GetObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: image.storageKey,
        }),
      );
      if (!object.Body) throw new Error("Photo contents are missing.");

      const bytes = await object.Body.transformToByteArray();
      const buffer = Buffer.from(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
      );
      const r2Ms = performance.now() - r2Started;

      const form = new FormData();
      form.append("file", buffer, {
        filename: image.originalName,
        contentType: image.mimeType,
      });

      const aiStarted = performance.now();
      const { data } = await axios.post<{ success: boolean; faces: Face[] }>(
        `${aiServiceUrl}/analyze`,
        form,
        { headers: form.getHeaders() },
      );
      const aiMs = performance.now() - aiStarted;
      if (!data.success || !Array.isArray(data.faces)) {
        throw new Error("Face analysis did not return a valid result.");
      }

      const faces = data.faces.map(({ embedding, ...face }) => {
        if (embedding?.length !== 512 || !embedding.every(Number.isFinite)) {
          throw new Error("Face analysis returned an invalid embedding.");
        }
        return {
          detection: { ...face, id: randomUUID(), imageId },
          embedding: `[${embedding.join(",")}]`,
        };
      });

      const dbStarted = performance.now();
      await prisma.$transaction(async (tx) => {
        // The conditional update serializes duplicate jobs. READY commits with the vectors.
        const updated = await tx.image.updateMany({
          where: { id: imageId, status: { not: "READY" } },
          data: { status: "READY" },
        });
        if (!updated.count || faces.length === 0) return;

        await tx.detectedFace.createMany({
          data: faces.map(({ detection }) => detection),
        });
        const embeddings = faces.map(({ detection, embedding }) => ({
          faceId: detection.id,
          embedding,
        }));
        await tx.$executeRaw`
          INSERT INTO "FaceEmbedding" ("id", "faceId", "embedding", "modelVersion", "createdAt")
          SELECT gen_random_uuid(), rows."faceId", rows."embedding"::vector, 'insightface_v1', NOW()
          FROM jsonb_to_recordset(${JSON.stringify(embeddings)}::jsonb)
            AS rows("faceId" text, "embedding" text)
        `;
      });
      const dbMs = performance.now() - dbStarted;

      console.info(
        JSON.stringify({
          event: "photo_processing_complete",
          imageId,
          queueMs,
          r2Ms: Math.round(r2Ms),
          aiMs: Math.round(aiMs),
          dbMs: Math.round(dbMs),
          processingMs: Math.round(performance.now() - started),
          faces: faces.length,
        }),
      );
    } catch (error) {
      if (job.attemptsMade + 1 >= (job.opts.attempts ?? 1)) {
        await prisma.image.updateMany({
          where: { id: imageId, status: { not: "READY" } },
          data: { status: "FAILED" },
        });
      }
      throw error;
    }
  },
  { connection: redis, concurrency: 2 },
);
worker.on("failed", (job, error) => {
  console.error("Photo processing failed", job?.id, error.message);
});
