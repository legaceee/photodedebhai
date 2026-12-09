"use client";

import { useState } from "react";
import { useUserStore } from "../store/useUserStore";
import { OwnerUpload } from "./OwnerUpload";
import { SelfieUpload } from "./SelfieUpload";
import { Skeleton } from "./ui/Skeleton";

export interface Room {
  id: string;
  roomCode: string;
  title: string;
  ownerId: string;
}

export const RoomContent = ({ room }: { room: Room }) => {
  const { user, isLoading } = useUserStore();
  const [activeTab, setActiveTab] = useState<"UPLOAD" | "FIND">("UPLOAD");

  if (isLoading) {
    return (
      <div className="w-full mt-8 p-4">
        <Skeleton className="h-[400px] w-full max-w-4xl mx-auto rounded-lg bg-surface/50" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8 p-12 border-2 border-dashed border-line rounded-lg flex flex-col justify-center items-center text-center space-y-3 bg-surface/20">
        <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center border border-line">
          <svg className="w-8 h-8 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-ink">Sign in to use this room</h3>
        <p className="text-muted max-w-sm text-sm font-sans">
          Sign in to upload photos or find your matches.
        </p>
      </div>
    );
  }

  const isOwner = user.id === room.ownerId;

  return (
    <div>
      {isOwner ? (
        <div className="space-y-8">
          <div className="flex justify-center">
            <div className="inline-flex bg-surface/60 border border-line/50 p-1.5 rounded-lg gap-1">
              <button
                onClick={() => setActiveTab("UPLOAD")}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-colors duration-200 cursor-pointer ${
                  activeTab === "UPLOAD"
                    ? "bg-accent text-on-accent shadow-sm"
                    : "text-muted hover:text-ink hover:bg-line/40"
                }`}
              >
                Add photos
              </button>
              <button
                onClick={() => setActiveTab("FIND")}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-colors duration-200 cursor-pointer ${
                  activeTab === "FIND"
                    ? "bg-accent text-on-accent shadow-sm"
                    : "text-muted hover:text-ink hover:bg-line/40"
                }`}
              >
                Find my photos
              </button>
            </div>
          </div>
          <div className="pt-2">
            {activeTab === "UPLOAD" ? (
              <OwnerUpload roomCode={room.roomCode} />
            ) : (
              <SelfieUpload roomCode={room.roomCode} />
            )}
          </div>
        </div>
      ) : (
        <SelfieUpload roomCode={room.roomCode} />
      )}
    </div>
  );
};

