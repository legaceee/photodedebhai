import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../utils/errorHandler";
import { prisma } from "@repo/db";

import { AuthRequest } from "../utils/authRequest";
import { success } from "zod";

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
      where: { roomCode: roomCode },
    });
    if (existingRoom) {
      throw new AppError("room already exists", 400);
    }
    const result = await prisma.room.create({
      data: {
        roomCode,
        title,
        ownerId: userId,
        members: {
          create: {
            userId,
          },
        },
      },
    }); // const createRoom = await prisma.room.create({
    //   data: {
    //     roomCode,
    //     title,
    //     ownerId: userId,
    //   },
    // });
    res.status(200).json({
      success: true,
      data: {
        result,
      },
    });
  },
);

export const joinRoom = asyncHandler(
  async (req: AuthRequest, res: Response) => {
    const userId = req.userId;
    const { roomCode } = req.body;
    if (!roomCode) {
      throw new AppError("RoomCode is Missing", 401);
    }
    const room = await prisma.room.findUnique({
      where: {
        roomCode,
      },
    });
    if (!room) {
      throw new AppError("room doesnot exists", 404);
    }
    const existingUser = await prisma.roomMember.findUnique({
      where: {
        roomId_userId: {
          roomId: room.id,
          userId: userId!,
        },
      },
    });
    if (existingUser) {
      throw new AppError("user already in the room", 400);
    }

    await prisma.roomMember.create({
      data: { roomId: room.id, userId: userId! },
    });
    res.status(200).json({
      success: true,
      message: `${userId} user joined the room`,
    });
  },
);

export const getRoom = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const roomCode = req.params.roomCode as string;
  console.log(userId, roomCode);
  if (!roomCode) {
    throw new AppError("roomCode is not defined", 402);
  }
  const room = await prisma.room.findFirst({
    where: {
      roomCode,
      members: {
        some: {
          userId,
        },
      },
    },
  });
  if (!room) {
    throw new AppError("room does not exist", 404);
  }
  res.status(200).json({
    success: true,
    room: room,
  });
});
