process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
import path from "path";
import dotenv from "dotenv";
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import express from "express";
import "./worker/imageWorker"; //temp for deployment
import cookieParser from "cookie-parser";
import cors from "cors";
import globalErrorHandler from "./utils/globalErrorHandler";

import { userRoutes } from "./routes/userRoutes";
import { roomRouter } from "./routes/roomRoutes";
import { uploadRouter } from "./routes/uploadRoutes";

const port = Number(process.env.PORT) || 3002;
// Parse allowed origins from environment variable (comma-separated) or default to localhost.
const corsOrigins = process.env.CORS_ORIGIN?.split(',').map(o => o.trim()).filter(Boolean) ?? ["http://localhost:3000"];

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);
      if (corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Reject other origins
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/rooms", roomRouter);
app.use("/api/v1/uploads", uploadRouter);
app.use(globalErrorHandler);
app.listen(3002, "0.0.0.0", () => console.log(`Server running on ${port}`));
