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
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files?.length)
    return next(new AppError("Select photos to upload.", 400));

  const started = performance.now();
  const limit = pLimit(5);
  const results = await Promise.allSettled(
    files.map((file) =>
      limit(async () => {
        const metadata = await sharp(file.buffer)
          .metadata()
          .catch(() => {
            throw new AppError(`Invalid image: ${file.originalname}.`, 400);
          });

        if (!metadata.width || !metadata.height) {
          throw new AppError(`Invalid image: ${file.originalname}.`, 400);
        }
        if (metadata.width > 5000 || metadata.height > 5000) {
          throw new AppError(
            `${file.originalname} exceeds the 5,000-pixel dimension limit.`,
            400,
          );
        }
      }),
    ),
  );

  const invalid = results.find((result) => result.status === "rejected");
  if (invalid) return next(invalid.reason);

  res.locals.imageDimensionsMs = performance.now() - started;
  next();
};
