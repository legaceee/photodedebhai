/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { downloadImagesAsZip } from "../../lib/download";
import ShareModal from "../../components/ShareModal";
import RevealOnScroll from "../../components/RevealOnScroll";
import Pagination from "../../components/Pagination";
import { toast } from "sonner";
import { Skeleton } from "../../components/ui/Skeleton";
import { apiUrl } from "../../lib/backend";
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
  const [roomDetails, setRoomDetails] = useState({
    roomCode: "",
    title: "",
    createdAt: "",
  });
  const [images, setImages] = useState<image[]>([]);
  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const itemsPerPage = parseInt(searchParams.get("limit") || "10", 10);

  const setCurrentPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const setItemsPerPage = (limit: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", limit.toString());
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };
  const [isLoadingRoom, setIsLoadingRoom] = useState(true);
  const selfieInput = useRef<HTMLInputElement>(null);
  const [isUploadingSelfie, setIsUploadingSelfie] = useState(false);
  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    e.target.value = "";
    setIsUploadingSelfie(true);
    const formData = new FormData();

    formData.append("image", file);

    try {
      const response = await fetch(
        apiUrl(`/uploads/${roomCode}/selfie`),
        { method: "POST", credentials: "include", body: formData },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok || !Array.isArray(data?.msg)) {
        throw new Error(data?.message || "Could not find your photos.");
      }
      setImages(data.msg);
      toast.success("Selfie uploaded successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not find your photos.");
    } finally {
      setIsUploadingSelfie(false);
    }
  };
  useEffect(() => {
    const room = async () => {
      try {
        const response = await fetch(
          apiUrl(`/rooms/room/${roomCode}`),
          {
            method: "GET",
            credentials: "include",
          },
        );
        if (!response.ok) {
          throw new Error("room fetching failed");
        }
        const data = await response.json();
        const date = new Date(data.room.createdAt);
        const formattedDate = date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
        });
        setRoomDetails((room) => ({
          ...room,
          roomCode: data.room.roomCode,
          title: data.room.title,
          createdAt: formattedDate,
        }));
      } catch {
        toast.error("Failed to fetch room details");
      } finally {
        setIsLoadingRoom(false);
      }
    };
    room();
  }, [roomCode]);

  return (
    <div className="bg-paper flex flex-col font-sans text-ink">
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Case Header */}
        {isLoadingRoom ? (
          <Skeleton className="h-60 w-full rounded-lg mb-10 bg-surface/50" />
        ) : (

          <header className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
            <div className="min-w-0">
              <p className="mb-2 text-xs font-medium text-muted">Room code <span className="ml-1 font-mono text-ink">{roomDetails?.roomCode || roomCode}</span></p>
              <h1 className="break-words font-editorial text-4xl leading-tight tracking-[-0.05em] sm:text-6xl">{roomDetails?.title || "Photo room"}</h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="button-secondary" onClick={openShareModal}>Share room</button>
              <button type="button" className="button-primary" disabled={isUploadingSelfie} onClick={() => selfieInput.current?.click()}>
                {isUploadingSelfie ? "Finding matches..." : "Find my photos"}
              </button>
              <input ref={selfieInput} type="file" className="hidden" accept="image/*" onChange={upload} disabled={isUploadingSelfie} />
            </div>
          </header>
        )}

        {/* matches Section */}
        <RevealOnScroll className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-surface/60 border border-line/50 p-4 rounded-lg w-full">
            <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-ink">Your photos</h2>
            {images.length > 0 && (
              <span className="bg-accent/15 border border-accent/30 text-accent px-3 py-0.5 rounded-full text-xs font-bold uppercase">
                {images.length} matches
              </span>
            )}
            </div>
            {images.length > 0 && (
              <button
                onClick={async () => {
                  await downloadImagesAsZip(images, `event_${roomCode}`);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent hover:bg-accent-hover text-on-accent font-bold text-xs px-5 py-2.5 rounded-xl transition-colors shadow-md active:scale-95 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download all (ZIP)
              </button>
            )}
          </div>

          {isUploadingSelfie ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="aspect-square w-full rounded-lg bg-surface/60"
                />
              ))}
            </div>
          ) : images.length > 0 ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {images
                  .slice(
                    (currentPage - 1) * itemsPerPage,
                    currentPage * itemsPerPage,
                  )
                  .map((img) => (
                    <div
                      key={img.id}
                      className="group relative aspect-square rounded-lg overflow-hidden bg-surface border border-line/60 hover:border-accent/40 transition-colors duration-300"
                    >
                      <img
                        src={apiUrl(`/uploads/file/${img.imageUrl.substring(img.imageUrl.lastIndexOf("/") + 1)}`)}
                        alt={img.originalName}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity flex items-end justify-center pb-4">
                        <a
                          href={apiUrl(`/uploads/file/${img.imageUrl.substring(img.imageUrl.lastIndexOf("/") + 1)}`)}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-accent/90 hover:bg-accent text-on-accent py-1.5 px-5 rounded-full transition-colors font-bold text-xs flex items-center gap-1.5 shadow-lg"
                        >
                          <svg
                            className="w-3 h-3"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2.5}
                              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                            />
                          </svg>
                          Save
                        </a>
                      </div>
                    </div>
                  ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalItems={images.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
                onItemsPerPageChange={setItemsPerPage}
              />
            </>
          ) : (
            <div className="bg-surface/40 rounded-lg border border-dashed border-line/50 p-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-14 h-14 bg-paper rounded-full flex items-center justify-center mb-2 border border-line">
                <svg
                  className="w-7 h-7 text-muted"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 className="text-base font-bold text-ink">
                No photos yet
              </h3>
              <p className="text-muted max-w-sm text-sm font-sans">
                Use a selfie to find photos of you in this room.
              </p>
            </div>
          )}
        </RevealOnScroll>
      </main>

      {showShare && (
        <ShareModal
          roomCode={roomDetails.roomCode || roomCode}
          roomTitle={roomDetails.title}
          onClose={closeShareModal}
        />
      )}
    </div>
  );
}
