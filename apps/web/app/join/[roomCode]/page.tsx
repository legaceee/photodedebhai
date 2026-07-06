"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "../../store/useUserStore";
import { apiUrl } from "../../lib/backend";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Loader2, ArrowRight, AlertCircle, LogIn } from "lucide-react";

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
      } catch (err: any) {
        setError(err.message || "Something went wrong. Please check the code and try again.");
        toast.error("Failed to join room.");
      } finally {
        setJoining(false);
      }
    }

    autoJoin();
  }, [user, isUserLoading, roomCode, router]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center font-sans p-6">
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_100%_200px,rgba(99,102,241,0.06),transparent)] pointer-events-none" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-gray-100/60 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        
        <div className="space-y-6 text-center">
          <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner">
            {joining ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : error ? (
              <AlertCircle className="w-8 h-8 text-red-500" />
            ) : (
              <ArrowRight className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              {joining ? "Joining Room..." : error ? "Unable to Join" : "Success"}
            </h1>
            <p className="text-gray-500 text-sm">
              {joining
                ? `Securing your invitation for room: ${roomCode.toUpperCase()}`
                : error
                ? error
                : "Redirecting you to the room gallery..."}
            </p>
          </div>

          {error && (
            <div className="space-y-3 pt-4">
              <button
                onClick={() => window.location.reload()}
                className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-colors shadow-lg active:scale-95"
              >
                Try Again
              </button>
              <button
                onClick={() => router.push("/rooms")}
                className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 transition-colors active:scale-95 text-sm"
              >
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
