import { NextFunction, Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { AuthRequest } from "../utils/authRequest";
import { AppError } from "../utils/errorHandler";
import jwt from "jsonwebtoken";
export const authorisedUser = asyncHandler(
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    const token =
      req.cookies?.refreshToken || req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw new AppError("No token", 401);
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
    req.userId = decoded.userId;
    next();
  },
);
