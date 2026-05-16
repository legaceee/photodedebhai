import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../utils/authRequest";
import path from "path";
import fs from "fs/promises";
import { AppError } from "../utils/errorHandler";
import { fileTypeFromBuffer } from "file-type";
import { ALLOWED_IMAGE_MIME_TYPE } from "../middleware/uploadMiddleware";
import { Response } from "express";
const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");

export const uploads = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.file) {
    throw new AppError("Missing input field", 400);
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
  res.status(201).json({
    id: safeName,
    sizeBytes: req.file.size,
    mimeType: req.file.mimetype,
  });
});
