import { Router } from "express";
import { authorisedUser } from "../middleware/auth";
import { createRoom, joinRoom } from "../controllers/roomController";

export const roomRouter: any = Router();

roomRouter.post("/createRoom", authorisedUser, createRoom);
roomRouter.post("/joinRoom", authorisedUser, joinRoom);
roomRouter.post("/deleteRoom", () => {});
