import { CookieOptions, Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { email, success, z } from "zod";
import { AppError } from "../utils/errorHandler";
import prisma from "@repo/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AuthRequest } from "../utils/authRequest";

const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
});

const signinSchema = z.object({
  username: z.string().min(3, "username must be at least 3 characters"),
  email: z.email("invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});
type signupSchema = z.infer<typeof signupSchema>;
type signinSchema = z.infer<typeof signinSchema>;

const isProduction = process.env.NODE_ENV === "production";
const authCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

function validateSignUpInput(body: any): {
  data?: signupSchema;
  error?: string;
} {
  console.log(body, typeof body);
  if (!body || typeof body !== "object") {
    return { error: "fields are missing" };
  }
  if (
    body.username === undefined ||
    !body.username ||
    typeof body.username !== "string"
  ) {
    return { error: "username is missing" };
  }
  const username = body.username.trim();
  if (body.email === undefined || typeof body.email !== "string") {
    return { error: "email is missing" };
  }
  const email = body.email.trim();

  if (body.password === undefined || typeof body.password !== "string") {
    return { error: "password is missing" };
  }
  const password = body.password.trim();
  if (
    body.confirmPassword === undefined ||
    typeof body.confirmPassword !== "string"
  ) {
    return { error: "confirm password is missing" };
  }
  const confirmPassword = body.confirmPassword.trim();
  return {
    data: {
      username,
      email,
      password,
      confirmPassword,
    },
  };
}

export const signup = asyncHandler(async (req: Request, res: Response) => {
  const { data, error } = validateSignUpInput(req.body);
  if (error) {
    throw new AppError(error, 401);
  }
  if (!data) {
    throw new AppError("Missing fields", 402);
  }

  const username = data.username;
  const password = data.password;
  const confirmPassword = data.confirmPassword;
  const email = data.email;
  if (password !== confirmPassword) {
    throw new AppError("password mismatch", 402);
  }
  const existingUser = await prisma.user.findFirst({
    where: {
      username,
    },
  });
  if (existingUser) {
    throw new AppError("User already exists", 403);
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      username,
      email,
      hashedPassword,
    },
  });
  res.status(201).json({
    success: true,
    message: "user created",
  });
});
function validateSignInInput(body: any): {
  data?: { username?: string; email?: string; password?: string };
  error?: string;
} {
  if (body === undefined || typeof body !== "object" || body === null) {
    return { error: "body is missing" };
  }
  if (typeof body.password !== "string" || body.password === undefined) {
    return { error: "missing input fields" };
  }
  const password = body.password.trim();
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!username && !email) {
    return { error: "username or email is required" };
  }

  return {
    data: {
      username: username || undefined,
      email: email || undefined,
      password,
    },
  };
}

export const signin = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { data, error } = validateSignInInput(req.body);
  if (error) {
    throw new AppError(error, 401);
  }
  if (!data) {
    throw new AppError("missing input", 401);
  }
    const username = data.username;
  const email = data.email;
  const password = data.password;
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        ...(username ? [{ username }] : []),
        ...(email ? [{ email }] : []),
      ],
    },
  });
  if (!user) {
    throw new AppError("signup before signin", 401);
  }
  const samePassword = await bcrypt.compare(password, user.hashedPassword);
  if (!samePassword) {
    throw new AppError("invalid credentials", 401);
  }
  const accessToken = await jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET!,
    { expiresIn: "15m" },
  );
  const refreshToken = await jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" },
  );

  res.cookie("accessToken", accessToken, {
    ...authCookieOptions,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    ...authCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.status(200).json({
    success: true,
    message: "signin sucessfull",
  });
});
export const getAllRooms = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.userId;
    const allRooms = await prisma.room.findMany({
      where: {
        members: {
          some: { userId },
        },
      },
      include: {
        members: true,
      },
    });
    if (allRooms.length === 0) {
      throw new AppError("user does not have any room", 404);
    }
    res.status(200).json({
      success: true,
      message: allRooms,
    });
  },
);

export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });
  if (!user) {
    throw new AppError("user does not exist", 404);
  }
  res.status(200).json({
    success: true,
    data: {
      id: user.id,
      username: user.username,
      email: user.email,
      profilePhotUrl: user.profilePhotoUrl,
    },
  });
});

export const refresh = asyncHandler(async (req: AuthRequest, res: Response) => {
  const token = req.cookies.refreshToken;

  if (!token) {
    throw new AppError("Please login again", 401);
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
  } catch (error) {
    throw new AppError("Invalid refresh token", 401);
  }

  const accessToken = jwt.sign(
    { userId: decoded.userId },
    process.env.JWT_SECRET!,
    { expiresIn: "15m" },
  );

  res.cookie("accessToken", accessToken, {
    ...authCookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.status(200).json({
    success: true,
  });
});
export const signOut = asyncHandler(async (req: AuthRequest, res: Response) => {
  res.clearCookie("accessToken", authCookieOptions);
  res.clearCookie("refreshToken", authCookieOptions);
  res.status(200).json({
    message: "user signed out",
  });
});
