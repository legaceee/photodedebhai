import { Router } from "express";
import { signin, signup } from "../controllers/userController";

export const userRoutes: any = Router();
userRoutes.post("/signin", signin);
userRoutes.post("/signup", signup);
