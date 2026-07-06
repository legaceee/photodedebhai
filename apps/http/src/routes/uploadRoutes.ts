import { Router } from "express";
import { upload } from "../middleware/uploadMiddleware";
import { validateImageDimensions } from "../middleware/validateImageDimensions";
import { selfieUpload, uploads, getPresignedUrls, confirmUploads, getFile } from "../controllers/uploadController";
import { authorisedUser } from "../middleware/auth";
import { validateSelfieDimension } from "../middleware/validateSelfie";

export const uploadRouter: any = Router();

uploadRouter.post(
  "/uploads/:roomCode",
  authorisedUser,
  upload.array("image", 10),
  validateImageDimensions,
  uploads,
);
uploadRouter.post(
  "/uploads/:roomCode/presigned-urls",
  authorisedUser,
  getPresignedUrls,
);
uploadRouter.post(
  "/uploads/:roomCode/confirm",
  authorisedUser,
  confirmUploads,
);
uploadRouter.post(
  "/:roomCode/selfie",
  authorisedUser,
  upload.single("image"),
  validateSelfieDimension,
  selfieUpload,
);
uploadRouter.get(
  "/file/:storageKey",
  authorisedUser,
  getFile,
);

