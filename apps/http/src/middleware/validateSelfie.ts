import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/errorHandler";
import sharp from "sharp";

export const validateSelfieDimension = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.file) {
    return next(new AppError("no files", 400));
  }
  const metadata = await sharp(req.file.buffer).metadata();
  if (!metadata.width || !metadata.height) {
    return next(new AppError("no metadata found", 400));
  }
  if (metadata.width > 5000 || metadata.height > 5000) {
    return next(new AppError("image dimesion too big", 400));
  }
  next();
};
