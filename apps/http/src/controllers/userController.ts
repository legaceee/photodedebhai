import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { z } from "zod";
import { AppError } from "../utils/errorHandler";

const signupSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
});
type signupSchema = z.infer<typeof signupSchema>;

function validateSignUpInput(body: any): {
  data?: signupSchema;
  error?: string;
} {
  if (!body || typeof body !== "object") {
    return { error: "fields are missing" };
  }
  if (
    body.username === "undefined" ||
    !body.username ||
    typeof body.username !== "string"
  ) {
    return { error: "username is missing" };
  }
  const username = body.username.trim();
  if (body.email === "undefined" || typeof body.email !== "string") {
    return { error: "email is missing" };
  }
  const email = body.email.trim();

  if (body.password === "undefined" || typeof body.password !== "string") {
    return { error: "password is missing" };
  }
  const password = body.password.trim();
  if (
    body.confirmePassword === "undefined" ||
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
  //to do later
});
