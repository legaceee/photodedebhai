import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/errorHandler";
import { prisma } from "@repo/db";
import { RoomManager } from "../rooms/roomManager";
import { AuthRequest } from "../utils/authRequest";

type createRoomInput = {
  roomCode: string;
  title: string;
};

function validateInput(body: any): {
  data?: createRoomInput;
  error?: string;
} {
  if (body === undefined || !body) {
    return { error: "Invalid Input" };
  }
  if (!body.roomCode || typeof body.roomCode !== "string") {
    return { error: "RoomID is required" };
  }
  const roomCode = String(body.roomCode.trim());
  if (
    body.title === undefined ||
    !body.title ||
    typeof body.title !== "string"
  ) {
    return { error: "room title is missing" };
  }
  const title = String(body.title.trim());
  return {
    data: {
      title,
      roomCode,
    },
  };
}
export const createRoom = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.userId;
    if (!userId) {
      throw new AppError("unauthorised", 402);
    }
    const { data, error } = validateInput(req.body);
    if (error) {
      throw new AppError(error, 401);
    }
    if (!data) {
      throw new AppError("something went wrong", 402);
    }
    const roomCode = data.roomCode;
    const title = data.title;
    const existingRoom = await prisma.room.findUnique({
      where: { id: roomCode },
    });
    if (existingRoom) {
      throw new AppError("room already exists", 400);
    }
    const room = new RoomManager().createRoom(roomCode);
    const createRoom = await prisma.room.create({
      data: {
        roomCode,
        title,
        ownerId: userId,
      },
    });
    res.status(200).json({
      success: true,
      msg: `room created successfully is the  ${roomCode}`,
    });
  },
);
