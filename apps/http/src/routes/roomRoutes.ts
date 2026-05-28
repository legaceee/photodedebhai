import { Router } from "express";
import { authorisedUser } from "../middleware/auth";
import { createRoom, getRoom, joinRoom } from "../controllers/roomController";

export const roomRouter: any = Router();

roomRouter.post("/createRoom", authorisedUser, createRoom);
roomRouter.post("/joinRoom", authorisedUser, joinRoom);
roomRouter.post("/deleteRoom", () => {});
roomRouter.get("/room/:roomCode", authorisedUser, getRoom);
