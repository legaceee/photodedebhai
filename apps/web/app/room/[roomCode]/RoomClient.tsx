"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { RoomUpload } from "../../components/RoomUpload";
import { useApp } from "../../providers/AppProvider";
import { useBatchUpload } from "../../hooks/useBatchUpload";
import { useRoomDetails } from "../../hooks/useRoomDetails";
import { API_BASE_URL } from "../../lib/api";

type RoomClientProps = {
  roomCode: string;
};

export default function RoomClient({ roomCode }: RoomClientProps) {
  const { user, status } = useApp();
  const { room, loading, formattedDate, error } = useRoomDetails(roomCode);
  const { files, previews, addFiles, removeFile, clearFiles } =
    useBatchUpload();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const isOwner = useMemo(() => {
    if (status !== "ready" || !user?.id || !room?.ownerId) {
      return false;
    }
    return user.id === room.ownerId;
  }, [status, user?.id, room?.ownerId]);

  const handleUpload = async () => {
    if (!files.length) {
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("image", file);
      });

      const response = await fetch(
        `${API_BASE_URL}/api/v1/uploads/uploads/${roomCode}`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        },
      );
      if (!response.ok) {
        throw new Error("Upload failed");
      }
      clearFiles();
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Upload failed",
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-(--app-bg) text-(--app-ink)">
      <Navbar room />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-24 pt-6">
        <section className="fade-up relative overflow-hidden rounded-[28px] border border-black/5 bg-(--app-surface) p-6 shadow-[0_20px_60px_-40px_rgba(15,23,42,0.6)] md:p-8">
          <div className="absolute -left-10 top-6 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,106,61,0.35),transparent_65%)]" />
          <div className="absolute -right-16 bottom-0 h-40 w-40 rounded-full bg-[radial-gradient(circle_at_center,rgba(31,122,118,0.3),transparent_70%)]" />

          {loading ? (
            <div className="space-y-3">
              <div className="h-6 w-40 rounded-full bg-black/10" />
              <div className="h-10 w-72 rounded-2xl bg-black/10" />
              <div className="h-4 w-60 rounded-full bg-black/10" />
            </div>
          ) : (
            <div className="relative flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3 text-sm text-(--app-muted)">
                <span className="rounded-full bg-black/5 px-3 py-1">
                  {isOwner ? "Owner" : "Member"}
                </span>
                {formattedDate && <span>{formattedDate}</span>}
              </div>
              <h1 className="text-3xl font-semibold text-(--app-ink) md:text-4xl">
                {room?.title ?? "Room"}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-2xl border border-black/5 bg-white/70 px-4 py-2 text-sm text-(--app-muted) shadow-sm">
                  Code:
                  <span className="ml-2 font-semibold text-(--app-ink)">
                    {room?.roomCode}
                  </span>
                </div>
                <Link
                  href={`/joinedRooms/${roomCode}`}
                  className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-(--app-ink) transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  Guest view
                </Link>
              </div>
            </div>
          )}
        </section>

        {error ? (
          <section className="rounded-3xl border border-black/5 bg-white/70 p-6 text-sm text-(--app-muted)">
            Unable to load this room right now. Please refresh and try again.
          </section>
        ) : loading ? (
          <section className="rounded-3xl border border-black/5 bg-white/70 p-6 text-sm text-(--app-muted)">
            Loading room details...
          </section>
        ) : status !== "ready" ? (
          <section className="rounded-3xl border border-black/5 bg-white/70 p-6 text-sm text-(--app-muted)">
            Checking your access...
          </section>
        ) : isOwner ? (
          <RoomUpload
            roomCode={roomCode}
            files={files}
            previews={previews}
            uploading={uploading}
            uploadError={uploadError}
            onFilesSelected={addFiles}
            onRemove={removeFile}
            onUpload={handleUpload}
          />
        ) : (
          <section className="rounded-3xl border border-black/5 bg-white/70 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-(--app-ink)">
              Uploads are owner-only
            </h2>
            <p className="mt-2 text-sm text-(--app-muted)">
              Ask the host to upload the event photos. You can still upload a
              selfie in the guest view to get matched results.
            </p>
            <Link
              href={`/joinedRooms/${roomCode}`}
              className="mt-4 inline-flex items-center rounded-full bg-(--app-accent) px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5"
            >
              Upload a selfie
            </Link>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
