import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../utils/authRequest";
import path from "path";
import fs from "fs/promises";
import { AppError } from "../utils/errorHandler";
import { fileTypeFromBuffer } from "file-type";
import { ALLOWED_IMAGE_MIME_TYPE } from "../middleware/uploadMiddleware";
import { Response } from "express";
import axios from "axios";
import FormData from "form-data";
import prisma from "@repo/db";
const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

export const uploads = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) {
    throw new AppError("Missing input field", 400);
  }
  const roomCode = req.params.roomCode as string;

  const room = await prisma.room.findUnique({
    where: {
      roomCode,
    },
  });

  if (!room) {
    throw new AppError("Room not found", 404);
  }
  const subscribedMember = await prisma.roomMember.findFirst({
    where: {
      roomId: room.id,
      userId: req.userId!,
    },
  });
  if (!subscribedMember) {
    throw new AppError("user not in this group", 401);
  }

  const detectedType = await fileTypeFromBuffer(req.file.buffer);
  if (!detectedType || !ALLOWED_IMAGE_MIME_TYPE.has(detectedType.mime)) {
    throw new AppError("unsupported or invalid image type", 400);
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const safeName = `${crypto.randomUUID()}.${detectedType.ext}`;
  const destination = path.join(UPLOAD_DIR, safeName);
  await fs.writeFile(destination, req.file.buffer, {
    flag: "wx",
    mode: 0o060,
  });
  const image = await prisma.image.create({
    data: {
      uploadedById: req.userId!,
      originalName: req.file.originalname,
      mimeType: detectedType.mime,
      size: req.file.size,
      roomId: room.id,
      storageKey: safeName,
    },
  });
  const form = new FormData();

  form.append("file", req.file.buffer, {
    filename: req.file.originalname,
    contentType: req.file.mimetype,
  });

  const aiResponse = await axios.post("http://127.0.0.1:8000/analyze", form, {
    headers: form.getHeaders(),
  });

  const faces = aiResponse.data.faces;
  await prisma.detectedFace.createMany({
    data: faces.map(
      (
        face: {
          faceIndex: number;
          detectionScore: number;
          x: number;
          y: number;
          width: number;
          height: number;
        },
        index: number,
      ) => ({
        imageId: image.id,

        boundingBox: {
          x: face.x,
          y: face.y,
          width: face.width,
          height: face.height,
        },

        faceIndex: index,

        detectionScore: face.detectionScore,
      }),
    ),
  });

  console.log(aiResponse);
  res.status(201).json({
    id: safeName,
    sizeBytes: req.file.size,
    mimeType: detectedType.mime,
    // ai: aiResponse.data,
  });
});
