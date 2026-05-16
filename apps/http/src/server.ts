// import crypto from "crypto";
// import express from "express";
// import fs from "fs/promises";
// import path from "path";
// import { fileTypeFromBuffer } from "file-type";
// import multer, { MulterError } from "multer";

// const app = express();
// app.disable("x-powered-by");
// app.use(express.json({ limit: "100kb" }));

// const UPLOAD_DIR = path.resolve(process.cwd(), "uploads"); //path where image now gets stored
// const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; //max file size
// const ALLOWED_IMAGE_MIME_TYPES = new Set([
//   "image/jpeg",
//   "image/png",
//   "image/webp",
// ]); //mime_types

// const upload = multer({
//   storage: multer.memoryStorage(), //store in memory
//   limits: { fileSize: MAX_FILE_SIZE_BYTES, files: 1 }, //maxfilesize and only 1 file at a time
//   fileFilter: (_req, file, cb) => {
//     if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
//       cb(null, true);
//       return;
//     }
//     cb(new Error("Only image files are allowed."));
//   },
// }); //upload of file

// app.post("/upload", upload.single("image"), async (req, res, next) => {
//   try {
//     if (!req.file) {
//       res.status(400).json({ error: "Image file is required." });
//       return;
//     }

//     const detectedType = await fileTypeFromBuffer(req.file.buffer);
//     if (!detectedType || !ALLOWED_IMAGE_MIME_TYPES.has(detectedType.mime)) {
//       res.status(400).json({ error: "Unsupported or invalid image type." });
//       return;
//     }

//     await fs.mkdir(UPLOAD_DIR, { recursive: true });

//     const safeName = `${crypto.randomUUID()}.${detectedType.ext}`;
//     const destination = path.join(UPLOAD_DIR, safeName);
//     await fs.writeFile(destination, req.file.buffer, {
//       flag: "wx",
//       mode: 0o600,
//     });

//     res.status(201).json({
//       id: safeName,
//       sizeBytes: req.file.size,
//       mimeType: detectedType.mime,
//     });
//   } catch (error) {
//     next(error);
//   }
// });

// app.use(
//   (
//     err: unknown,
//     _req: express.Request,
//     res: express.Response,
//     _next: express.NextFunction,
//   ) => {
//     if (err instanceof MulterError) {
//       if (err.code === "LIMIT_FILE_SIZE") {
//         res.status(413).json({ error: "File too large." });
//         return;
//       }
//       res.status(400).json({ error: err.message });
//       return;
//     }

//     if (err instanceof Error) {
//       res.status(400).json({ error: err.message });
//       return;
//     }

//     res.status(500).json({ error: "Unexpected server error." });
//   },
// );

// app.listen(3002, () => console.log("server running"));
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
import express, { NextFunction, Request, Response } from "express";
import crypto from "crypto";
import multer from "multer";
import path from "path";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import globalErrorHandler from "./utils/globalErrorHandler";
import { asyncHandler } from "./utils/asyncHandler";
import { AppError } from "./utils/errorHandler";
import { fileTypeFromBuffer } from "file-type";
import fs from "fs/promises";
import { userRoutes } from "./routes/userRoutes";
import { roomRouter } from "./routes/roomRoutes";
const app = express();
app.use(express.json());
app.use(cookieParser());
const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPE = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const upload = multer({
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
dotenv.config();

app.post(
  "/upload",
  upload.single("image"),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw new AppError("image file is required", 400);
    }
    const detectedType = await fileTypeFromBuffer(req.file.buffer);
    if (!detectedType || !ALLOWED_IMAGE_MIME_TYPE.has(detectedType.mime)) {
      throw new AppError("unsuppported or invalid image type", 400);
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
      mimeType: detectedType.mime,
    });
  }),
);
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/rooms", roomRouter);
app.use(globalErrorHandler);
app.listen(3002, () => console.log("Server running"));
