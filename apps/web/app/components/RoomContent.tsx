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
        <Skeleton className="h-[400px] w-full max-w-4xl mx-auto rounded-[2rem] bg-noir-card/50" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8 p-12 border-2 border-dashed border-noir-border rounded-[2rem] flex flex-col justify-center items-center text-center space-y-3 bg-noir-card/20">
        <div className="w-16 h-16 bg-noir-card rounded-full flex items-center justify-center border border-noir-border">
          <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h3 className="text-lg font-bold text-white font-detective-title uppercase tracking-wider">Clearance Required</h3>
        <p className="text-slate-400 max-w-sm text-sm font-detective-body">
          Authenticate your identity to upload evidence or locate your dossier photos.
        </p>
      </div>
    );
  }

  const isOwner = user.id === room.ownerId;

  return (
    <div className="mt-8">
      {isOwner ? (
        <div className="space-y-8">
          <div className="flex justify-center">
            <div className="inline-flex bg-noir-card/60 border border-noir-border/50 p-1.5 rounded-2xl gap-1">
              <button
                onClick={() => setActiveTab("UPLOAD")}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-200 font-detective-title cursor-pointer ${
                  activeTab === "UPLOAD"
                    ? "bg-noir-accent text-noir-dark shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-noir-border/40"
                }`}
              >
                Upload Evidence
              </button>
              <button
                onClick={() => setActiveTab("FIND")}
                className={`px-6 py-2.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-all duration-200 font-detective-title cursor-pointer ${
                  activeTab === "FIND"
                    ? "bg-noir-accent text-noir-dark shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-noir-border/40"
                }`}
              >
                Locate My Photos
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

