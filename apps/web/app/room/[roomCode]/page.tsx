"use client";

import { use, useEffect, useState, Suspense } from "react";
import { notFound, useSearchParams, useRouter, usePathname } from "next/navigation";
import { RoomContent, type Room } from "../../components/RoomContent";
import { apiUrl } from "../../lib/backend";
import { Skeleton } from "../../components/ui/Skeleton";
import ShareModal from "../../components/ShareModal";

interface PageProps {
  params: Promise<{
    roomCode: string;
  }>;
}

function RoomPageContent({ params }: PageProps) {
  const { roomCode } = use(params);
  const [room, setRoom] = useState<{ room: Room } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const showShare = searchParams.get("share") === "true";

  const openShareModal = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("share", "true");
    router.push(`${pathname}?${params.toString()}`);
  };

  const closeShareModal = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("share");
    router.push(`${pathname}?${params.toString()}`);
  };

  useEffect(() => {
    async function fetchRoom() {
      try {
        const res = await fetch(apiUrl(`/rooms/room/${roomCode}`), {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) {
          if (res.status === 404) {
            setError("404");
          } else {
            setError(`Backend returned ${res.status}`);
          }
          return;
        }
        const data = await res.json();
        setRoom(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not open the room.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchRoom();
  }, [roomCode]);

  if (isLoading) {
    return (
      <div className="bg-paper flex flex-col font-sans">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Skeleton className="h-[200px] w-full rounded-lg mb-10 bg-surface/50" />
          <Skeleton className="h-[400px] w-full rounded-lg bg-surface/50" />
        </main>
      </div>
    );
  }

  if (error === "404") {
    notFound();
  }

  if (error) {
    throw new Error(error);
  }

  if (!room || !room.room) {
    notFound();
  }

  return (
    <div className="bg-paper flex flex-col font-sans">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">

        <header className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-medium text-muted">Room code <span className="ml-1 font-mono text-ink">{room.room.roomCode}</span></p>
            <h1 className="break-words font-editorial text-4xl leading-tight tracking-[-0.05em] sm:text-6xl">{room.room.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="button-primary" onClick={openShareModal}>Share room</button>
            <button type="button" className="button-secondary" onClick={() => router.push("/settings")}>Settings</button>
          </div>
        </header>

        {/* Upload Interface */}
        <RoomContent room={room.room} />
      </main>

      {showShare && (
        <ShareModal
          roomCode={room.room.roomCode}
          roomTitle={room.room.title}
          onClose={closeShareModal}
        />
      )}
    </div>
  );
}


export default function RoomPage({ params }: PageProps) {
  return (
    <Suspense fallback={
      <div className="bg-paper flex flex-col font-sans">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Skeleton className="h-[200px] w-full rounded-lg mb-10 bg-surface/50" />
          <Skeleton className="h-[400px] w-full rounded-lg bg-surface/50" />
        </main>
      </div>
    }>
      <RoomPageContent params={params} />
    </Suspense>
  );
}

