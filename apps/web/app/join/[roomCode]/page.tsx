"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "../../store/useUserStore";
import { apiUrl } from "../../lib/backend";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Loader2, ArrowRight, AlertCircle } from "lucide-react";

interface PageProps {
  params: Promise<{
    roomCode: string;
  }>;
}

export default function JoinRoomPage({ params }: PageProps) {
  const { roomCode } = use(params);
  const router = useRouter();
  const { user, isLoading: isUserLoading } = useUserStore();
  const [joining, setJoining] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isUserLoading) return;

    if (!user) {
      toast.info("Please log in to join the room.");
      router.push(`/auth?redirect=/join/${roomCode}`);
      return;
    }

    async function autoJoin() {
      try {
        setJoining(true);
        setError(null);

        const response = await fetch(apiUrl("/rooms/joinRoom"), {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ roomCode }),
        });

        const data = await response.json();

        if (response.ok) {
          toast.success("Successfully joined the room!");
          router.push(`/joinedRooms/${roomCode}`);
        } else {
          // If already joined, redirect directly
          if (response.status === 400 || (data.message && data.message.includes("already"))) {
            toast.info("You are already a member of this room.");
            router.push(`/joinedRooms/${roomCode}`);
          } else {
            throw new Error(data.message || "Failed to join room");
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong. Please check the code and try again.");
        toast.error("Failed to join room.");
      } finally {
        setJoining(false);
      }
    }

    autoJoin();
  }, [user, isUserLoading, roomCode, router]);

  return (
    <div className="bg-paper flex items-center justify-center font-sans p-6">
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-surface rounded-lg p-8 shadow-sm border border-line relative overflow-hidden"
      >
        
        <div className="space-y-6 text-center">
          <div className="mx-auto w-16 h-16 bg-subtle text-accent rounded-lg flex items-center justify-center shadow-inner">
            {joining ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : error ? (
              <AlertCircle className="w-8 h-8 text-red-500" />
            ) : (
              <ArrowRight className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-ink tracking-tight">
              {joining ? "Joining room..." : error ? "Unable to join" : "Success"}
            </h1>
            <p className="text-muted text-sm">
              {joining
                ? `Joining ${roomCode.toUpperCase()}`
                : error
                ? error
                : "Opening the room..."}
            </p>
          </div>

          {error && (
            <div className="space-y-3 pt-4">
              <button
                onClick={() => window.location.reload()}
                className="button-primary w-full"
              >
                Try again
              </button>
              <button
                onClick={() => router.push("/rooms")}
                className="button-secondary w-full"
              >
                Back to rooms
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
