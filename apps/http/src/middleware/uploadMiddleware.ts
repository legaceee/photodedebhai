import path from "path";
import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../utils/authRequest";
import multer from "multer";
import { NextFunction, Request } from "express";

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPE = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES, files: 1 },
  fileFilter: (
    req: Request,
    file: Express.Multer.File,
    cb: multer.FileFilterCallback,
  ) => {
    if (ALLOWED_IMAGE_MIME_TYPE.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error("invalid"));
  },
});
