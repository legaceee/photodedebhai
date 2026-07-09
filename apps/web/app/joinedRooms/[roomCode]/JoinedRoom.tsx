/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/no-unescaped-entities */
"use client";
import { useEffect, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { downloadImagesAsZip } from "../../lib/download";
import ShareModal from "../../components/ShareModal";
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
  const [isUploadingSelfie, setIsUploadingSelfie] = useState(false);
  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const formData = new FormData();

    formData.append("image", file);

    try {
      const response = await fetch(
        apiUrl(`/uploads/${roomCode}/selfie`),
        { method: "POST", credentials: "include", body: formData },
      );
      if (!response.ok) {
        throw new Error("failed to upload");
      }
      const data = await response.json();
      setImages(() => [...data.msg]);
      toast.success("Selfie uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload selfie");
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
      } catch (error) {
        toast.error("Failed to fetch room details");
      } finally {
        setIsLoadingRoom(false);
      }
    };
    room();
  }, [roomCode]);

  return (
    <div className="min-h-screen bg-noir-dark flex flex-col font-detective-body dossier-grid text-slate-100">
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Case Header */}
        {isLoadingRoom ? (
          <Skeleton className="h-60 w-full rounded-[2.5rem] mb-10 bg-noir-card/50" />
        ) : (
          <div className="relative overflow-hidden bg-gradient-to-br from-noir-card via-[#0f1117] to-noir-dark rounded-[2.5rem] p-8 sm:p-12 shadow-2xl border border-noir-border/50 mb-10 group flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="absolute top-0 right-0 w-80 h-80 bg-noir-accent/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 group-hover:bg-noir-accent/10 transition-colors duration-700" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-noir-accent/3 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3 group-hover:bg-noir-accent/6 transition-colors duration-700" />
            <div className="absolute inset-0 opacity-20 dossier-grid rounded-[2.5rem]" />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center rounded-full border border-noir-accent/30 bg-noir-accent/10 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-noir-accent tracking-widest uppercase shadow-sm font-detective-title">
                <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
                Evidence Gallery
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight drop-shadow-md font-detective-title uppercase">
                {roomDetails?.title || "Case"}
              </h1>
              <p className="text-slate-400 font-medium text-sm max-w-xl">
                All moments captured in this investigation — ready for your retrieval.
              </p>
            </div>

            <div className="relative z-10 bg-noir-dark/50 backdrop-blur-md rounded-3xl p-6 border border-noir-border flex flex-col items-center sm:items-end text-center sm:text-right shrink-0 shadow-inner gap-4">
              <div className="flex flex-col sm:flex-row gap-3 w-full justify-center sm:justify-end">
                <button
                  onClick={openShareModal}
                  className="bg-noir-dark/80 hover:bg-noir-dark text-slate-200 backdrop-blur-md border border-noir-border/60 hover:border-noir-accent/40 px-5 py-3 rounded-2xl font-bold transition-all shadow-xl active:scale-95 cursor-pointer flex items-center justify-center gap-2 text-xs font-detective-title uppercase tracking-wider"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 10.742l4.636-2.318M8.684 13.258l4.636 2.318m-8.156-2.318a3 3 0 110-6 3 3 0 010 6zm10.763-4.636a3 3 0 110-6 3 3 0 010 6zm0 12a3 3 0 110-6 3 3 0 010 6z" />
                  </svg>
                  Share
                </button>
              <label
                htmlFor="upload"
                className={`relative rounded-2xl bg-noir-accent px-6 py-3 text-noir-dark font-bold shadow-xl hover:bg-noir-accent-hover transition-all cursor-pointer active:scale-95 flex items-center gap-2 text-xs font-detective-title uppercase tracking-wider ${isUploadingSelfie ? "opacity-50 pointer-events-none" : ""}`}
              >
                {isUploadingSelfie ? (
                  <div className="w-4 h-4 border-2 border-noir-dark border-t-transparent rounded-full animate-spin" />
                ) : (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                )}
                {isUploadingSelfie ? "Scanning..." : "Upload Selfie"}
                <input
                  type="file"
                  className="hidden"
                  id="upload"
                  accept="image/*"
                  onChange={upload}
                  disabled={isUploadingSelfie}
                />
              </label>
            </div>
              <p className="text-xs text-slate-500 font-mono tracking-wider">
                AI FACE MATCHING ACTIVE
              </p>
            </div>
          </div>
        )}

        {/* Matches Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-noir-card/60 border border-noir-border/50 p-4 rounded-2xl w-full">
            <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-white font-detective-title uppercase tracking-wider">Evidence Photos</h2>
            {images.length > 0 && (
              <span className="bg-noir-accent/15 border border-noir-accent/30 text-noir-accent px-3 py-0.5 rounded-full text-xs font-bold font-detective-title uppercase">
                {images.length} Matches
              </span>
            )}
            </div>
            {images.length > 0 && (
              <button
                onClick={async () => {
                  await downloadImagesAsZip(images, `event_${roomCode}`);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-noir-accent hover:bg-noir-accent-hover text-noir-dark font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer font-detective-title uppercase tracking-wider"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download All (ZIP)
              </button>
            )}
          </div>

          {isUploadingSelfie ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className="aspect-square w-full rounded-2xl bg-noir-card/60"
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
                      className="group relative aspect-square rounded-2xl overflow-hidden bg-noir-card border border-noir-border/60 hover:border-noir-accent/40 hover:shadow-[0_0_20px_rgba(245,158,11,0.1)] transition-all duration-300"
                    >
                      <img
                        src={apiUrl(`/uploads/file/${img.imageUrl.substring(img.imageUrl.lastIndexOf("/") + 1)}`)}
                        alt={img.originalName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                        <a
                          href={apiUrl(`/uploads/file/${img.imageUrl.substring(img.imageUrl.lastIndexOf("/") + 1)}`)}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-noir-accent/90 hover:bg-noir-accent text-noir-dark py-1.5 px-5 rounded-full transition-all font-bold text-xs flex items-center gap-1.5 shadow-lg font-detective-title uppercase tracking-wider"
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
            <div className="bg-noir-card/40 rounded-3xl border border-dashed border-noir-border/50 p-16 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-14 h-14 bg-noir-dark rounded-full flex items-center justify-center mb-2 border border-noir-border">
                <svg
                  className="w-7 h-7 text-slate-500"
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
              <h3 className="text-base font-bold text-white font-detective-title uppercase tracking-wider">
                No Evidence Found
              </h3>
              <p className="text-slate-500 max-w-sm text-sm font-detective-body">
                Upload a selfie above. Our AI will scan and surface all photos where you appear.
              </p>
            </div>
          )}
        </div>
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
