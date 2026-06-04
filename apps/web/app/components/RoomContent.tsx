"use client";

import { useState } from "react";
import { useUserStore } from "../store/useUserStore";
import { OwnerUpload } from "./OwnerUpload";
import { SelfieUpload } from "./SelfieUpload";
import { Skeleton } from "./ui/Skeleton";

interface Room {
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
        <Skeleton className="h-[400px] w-full max-w-4xl mx-auto rounded-[2rem]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8 p-12 border-2 border-dashed border-gray-200 rounded-[2rem] flex flex-col justify-center items-center text-center space-y-3 bg-gray-50/50">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900">Authentication Required</h3>
        <p className="text-gray-500 max-w-sm">Please log in to your account to upload photos or find pictures of yourself.</p>
      </div>
    );
  }

  const isOwner = user.id === room.ownerId;

  return (
    <div className="mt-8">
      {isOwner ? (
        <div className="space-y-8">
          <div className="flex justify-center">
            <div className="inline-flex bg-gray-100/80 p-1.5 rounded-2xl">
              <button
                onClick={() => setActiveTab("UPLOAD")}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                  activeTab === "UPLOAD"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                }`}
              >
                Upload Event Photos
              </button>
              <button
                onClick={() => setActiveTab("FIND")}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                  activeTab === "FIND"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-200/50"
                }`}
              >
                Find My Photos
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
