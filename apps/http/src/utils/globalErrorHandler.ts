import { Request, Response, NextFunction } from "express";
import { AppError } from "./errorHandler";
import { MulterError } from "multer";

const handlePrismaErrors = (err: any) => {
  if (err.code === "P2002") {
    const fields = err.meta?.target?.join(",") || "fields";
    return new AppError(`Duplicate value for ${fields}`, 400);
  }

  if (err.code === "P2003") {
    return new AppError("Invalid reference (related record not found)", 400);
  }

  if (err.code === "P2025") {
    return new AppError("Record not found", 404);
  }

  return err;
};

const handleJWTErrors = (err: any) => {
  if (err.name === "JSONWebTokenError") {
    return new AppError("Invalid token, please login again", 401);
  }

  if (err.name === "TokenExpiredError") {
    return new AppError("Token expired, please login again", 401);
  }

  return err;
};

const handleMulterErrors = (err: MulterError) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return new AppError("File too large", 413);
  }

  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    return new AppError("Unexpected file field", 400);
  }

  return new AppError(err.message, 400);
};

export default (err: any, req: Request, res: Response, next: NextFunction) => {
  let error = err;

  // Transform known errors
  if (error.code && error.code.startsWith("P2")) {
    error = handlePrismaErrors(error);
  }

  if (
    error.name === "JSONWebTokenError" ||
    error.name === "TokenExpiredError"
  ) {
    error = handleJWTErrors(error);
  }
  if (error instanceof MulterError) {
    error = handleMulterErrors(error);
  }
  // Default values
  const statusCode = error.statusCode || 500;
  const message = error.message || "Something went wrong";

  res.status(statusCode).json({
    status: statusCode >= 500 ? "error" : "fail",
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};
