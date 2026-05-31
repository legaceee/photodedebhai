import { Router } from "express";
import {
  getAllRooms,
  getMe,
  refresh,
  signin,
  signup,
} from "../controllers/userController";
import { authorisedUser } from "../middleware/auth";

export const userRoutes: any = Router();
userRoutes.post("/signin", signin);
userRoutes.post("/signup", signup);
userRoutes.get("/joinedRooms", authorisedUser, getAllRooms);
userRoutes.get("/whoAmI", authorisedUser, getMe);
userRoutes.post("/refresh", refresh);
