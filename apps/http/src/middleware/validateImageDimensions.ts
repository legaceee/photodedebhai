import { NextFunction, Response } from "express";
import pLimit from "p-limit";
import sharp from "sharp";
import { AuthRequest } from "../utils/authRequest";
import { AppError } from "../utils/errorHandler";

export const validateImageDimensions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError("No file uploaded", 400));
  }
  const files = req.files as Express.Multer.File[];
  const limit = pLimit(5);
  const metaDataList = await Promise.all(
    files.map((file) => limit(() => sharp(file.buffer).metadata())),
  );

  for (const metadata of metaDataList) {
    if (!metadata.width || !metadata.height) {
      return next(new AppError("Invalid image", 400));
    }

    if (metadata.width > 5000 || metadata.height > 5000) {
      return next(new AppError("Image dimensions too large", 400));
    }
  }
  next();
};
