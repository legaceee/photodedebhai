process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
import express from "express";
import "./worker/imageWorker"; //temp for deployment
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import globalErrorHandler from "./utils/globalErrorHandler";

import { userRoutes } from "./routes/userRoutes";
import { roomRouter } from "./routes/roomRoutes";
import { uploadRouter } from "./routes/uploadRoutes";
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
dotenv.config();
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/rooms", roomRouter);
app.use("/api/v1/uploads", uploadRouter);
app.use(globalErrorHandler);
app.listen(3002, () => console.log("Server running"));
