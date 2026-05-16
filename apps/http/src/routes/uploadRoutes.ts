import { Router } from "express";
import { upload } from "../middleware/uploadMiddleware";
import { validateImageDimensions } from "../middleware/validateImageDimensions";
import { uploads } from "../controllers/uploadController";

export const uploadRouter: any = Router();

uploadRouter.post(
  "/uploads",
  upload.single("image"),
  validateImageDimensions,
  uploads,
);
