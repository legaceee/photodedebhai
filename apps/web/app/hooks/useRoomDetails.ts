"use client";

import { useEffect, useMemo, useState } from "react";
import { API_BASE_URL } from "../lib/api";

type RoomDetails = {
  id: string;
  roomCode: string;
  title: string;
  ownerId: string;
  createdAt: string;
};

type RoomState = {
  room: RoomDetails | null;
  loading: boolean;
  error: string | null;
};

export function useRoomDetails(roomCode: string) {
  const [state, setState] = useState<RoomState>({
    room: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let isMounted = true;

    async function getRoom() {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/v1/rooms/room/${roomCode}`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        if (!response.ok) {
          throw new Error("Unable to fetch room details");
        }
        const data = await response.json();
        if (isMounted) {
          setState({ room: data.room, loading: false, error: null });
        }
      } catch (error) {
        if (isMounted) {
          setState({
            room: null,
            loading: false,
            error: error instanceof Error ? error.message : "Request failed",
          });
        }
      }
    }

    if (roomCode) {
      getRoom();
    }

    return () => {
      isMounted = false;
    };
  }, [roomCode]);

  const formattedDate = useMemo(() => {
    if (!state.room?.createdAt) {
      return "";
    }
    const date = new Date(state.room.createdAt);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [state.room?.createdAt]);

  return {
    ...state,
    formattedDate,
  };
}
