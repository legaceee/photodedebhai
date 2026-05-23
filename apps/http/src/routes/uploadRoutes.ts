import { Router } from "express";
import { upload } from "../middleware/uploadMiddleware";
import { validateImageDimensions } from "../middleware/validateImageDimensions";
import { selfieUpload, uploads } from "../controllers/uploadController";
import { authorisedUser } from "../middleware/auth";

export const uploadRouter: any = Router();

uploadRouter.post(
  "/uploads/:roomCode",
  authorisedUser,
  upload.array("image", 10),
  validateImageDimensions,
  uploads,
);
uploadRouter.post(
  "/:roomCode/selfie",
  authorisedUser,
  upload.single("image"),
  validateImageDimensions,
  selfieUpload,
);
