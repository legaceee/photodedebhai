import { Router } from "express";
import { authorisedUser } from "../middleware/auth";
import { createRoom } from "../controllers/roomController";

export const roomRouter: any = Router();

roomRouter.post("/createRoom", authorisedUser, createRoom);
roomRouter.post("/joinRoom", () => {});
roomRouter.post("/deleteRoom", () => {});
