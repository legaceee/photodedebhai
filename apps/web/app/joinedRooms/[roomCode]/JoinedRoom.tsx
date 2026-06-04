"use client";
import { useState, type ChangeEvent } from "react";
import Navbar from "../../components/Navbar";
import { useRoomDetails } from "../../hooks/useRoomDetails";
import { API_BASE_URL } from "../../lib/api";
type roomProps = {
  roomCode: string;
};
type image = {
  id: string;
  originalName: string;
  distance: number;
  imageUrl: string;
};
export default function JoinedRoom({ roomCode }: roomProps) {
  const [images, setImages] = useState<image[]>([]);
  const [uploading, setUploading] = useState(false);
  const { room, loading, formattedDate, error } = useRoomDetails(roomCode);
  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    e.currentTarget.value = "";
    const formData = new FormData();

    formData.append("image", file);

    try {
      setUploading(true);
      const response = await fetch(
        `${API_BASE_URL}/api/v1/uploads/${roomCode}/selfie`,
        { method: "POST", credentials: "include", body: formData },
      );
      if (!response.ok) {
        throw new Error("failed to upload");
      }
      const data = await response.json();
      setImages(() => [...data.msg]);
      console.log(data);
    } catch (error) {
      console.log(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-(--app-bg) text-(--app-ink)">
      <Navbar room />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-20 pt-6">
        <section className="fade-up relative overflow-hidden rounded-[28px] border border-black/5 bg-(--app-surface) p-6 shadow-[0_24px_70px_-45px_rgba(15,23,42,0.7)] md:p-8">
          <div className="absolute -right-16 top-0 h-40 w-40 rounded-full bg-[radial-gradient(circle_at_center,rgba(31,122,118,0.25),transparent_70%)]" />
          <div className="absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,106,61,0.25),transparent_70%)]" />

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-3">
              <span className="w-fit rounded-full bg-(--app-accent-2)/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-(--app-accent-2)">
                Joined room
              </span>
              <h1 className="text-3xl font-semibold md:text-4xl">
                {loading
                  ? "Loading..."
                  : error
                    ? "Room unavailable"
                    : room?.title ?? "Room"}
              </h1>
              <p className="text-sm text-(--app-muted)">
                {formattedDate ? `${formattedDate} ·` : ""} Upload a selfie to
                discover your photos instantly.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3">
              <label
                htmlFor="upload"
                className={`relative inline-flex items-center rounded-full bg-(--app-accent) px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 ${
                  uploading ? "pointer-events-none opacity-70" : ""
                }`}
              >
                {uploading ? "Searching..." : "Upload your selfie"}
                <span className="absolute -top-2 right-2 rounded-full bg-black/80 px-2 py-1 text-[10px] font-semibold text-white">
                  AI
                </span>
                <input
                  type="file"
                  className="hidden"
                  id="upload"
                  accept="image/*"
                  onChange={upload}
                />
              </label>
              <p className="text-xs text-(--app-muted)">
                We only use your selfie to match faces in this room.
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-(--app-ink)">
              Matches for you
            </h2>
            <p className="mt-1 text-sm text-(--app-muted)">
              {error
                ? "We could not load the room details."
                : images.length > 0
                  ? `${images.length} image${images.length === 1 ? "" : "s"} found`
                  : "Upload a selfie to start matching"}
            </p>
          </div>
        </section>

        {images.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((img) => (
              <div
                className="group relative overflow-hidden rounded-3xl border border-black/5 bg-white/80 shadow-sm"
                key={img.id}
              >
                <img
                  src={img.imageUrl}
                  alt={img.originalName}
                  className="h-56 w-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 transition group-hover:opacity-100" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white opacity-0 transition group-hover:opacity-100">
                  <span className="text-xs">Match</span>
                  <a
                    href={img.imageUrl}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-black"
                  >
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-black/5 bg-white/70 p-6 text-sm text-(--app-muted)">
            No matches yet. Upload a selfie to see the photos that include you.
          </div>
        )}
      </main>
    </div>
  );
}
