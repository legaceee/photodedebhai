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
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Premium Header */}
        {isLoadingRoom ? (
          <Skeleton className="h-75 w-full rounded-[2.5rem] mb-10" />
        ) : (
          <div className="relative overflow-hidden bg-linear-to-tr from-purple-900 via-pink-900 to-black rounded-[2.5rem] p-8 sm:p-12 shadow-2xl border border-white/10 mb-10 group flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 group-hover:bg-purple-500/30 transition-colors duration-700" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-500/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3 group-hover:bg-pink-500/30 transition-colors duration-700" />

            <div className="relative z-10 space-y-4">
              <div className="inline-flex items-center rounded-full border border-pink-400/30 bg-pink-400/10 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-pink-200 tracking-widest uppercase shadow-sm">
                <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
                Event Gallery
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
                {roomDetails?.title || "Event"}
              </h1>
              <p className="text-pink-100/80 font-medium text-lg max-w-xl">
                All the moments we captured together, ready for you to keep.
              </p>
            </div>

            <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 flex flex-col items-center sm:items-end text-center sm:text-right shrink-0 shadow-inner gap-4">
              <div className="flex flex-col sm:flex-row gap-3 w-full justify-center sm:justify-end">
                <button
                  onClick={openShareModal}
                  className="bg-white/15 hover:bg-white/25 text-white backdrop-blur-md border border-white/25 px-6 py-4 rounded-2xl font-bold transition-all shadow-xl active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 10.742l4.636-2.318M8.684 13.258l4.636 2.318m-8.156-2.318a3 3 0 110-6 3 3 0 010 6zm10.763-4.636a3 3 0 110-6 3 3 0 010 6zm0 12a3 3 0 110-6 3 3 0 010 6z" />
                  </svg>
                  Share Room
                </button>
              <label
                htmlFor="upload"
                className={`relative rounded-2xl bg-white px-8 py-4 text-gray-900 font-bold shadow-xl hover:bg-gray-50 transition-all cursor-pointer active:scale-95 flex items-center gap-3 ${isUploadingSelfie ? "opacity-50 pointer-events-none" : ""}`}
              >
                {isUploadingSelfie ? (
                  <div className="w-5 h-5 border-2 border-gray-400 border-t-gray-900 rounded-full animate-spin" />
                ) : (
                  <svg
                    className="w-5 h-5"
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
                {isUploadingSelfie ? "Scanning..." : "Upload Your Selfie"}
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
              <p className="mt-4 text-sm text-pink-100/80 font-medium tracking-wide">
                We'll scan and find you instantly
              </p>
            </div>
          </div>
        )}

        {/* Matches Section */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-3xl border border-gray-100 shadow-sm w-full">
            <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-gray-900">Your Photos</h2>
            {images.length > 0 && (
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">
                {images.length} Matches
              </span>
            )}
            </div>
            {images.length > 0 && (
              <button
                onClick={async () => {
                  await downloadImagesAsZip(images, `event_${roomCode}`);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-black hover:bg-gray-800 text-white font-bold text-sm px-5 py-3 rounded-2xl transition-all shadow-md active:scale-95 cursor-pointer"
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
                  className="aspect-square w-full rounded-2xl"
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
                      className="group relative aspect-square rounded-2xl overflow-hidden bg-white border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300"
                    >
                      <img
                        src={img.imageUrl}
                        alt={img.originalName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                        <a
                          href={apiUrl(`/uploads/file/${img.imageUrl.substring(img.imageUrl.lastIndexOf("/") + 1)}`)}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-white/20 hover:bg-white/40 backdrop-blur-md border border-white/30 text-white py-2 px-6 rounded-full transition-all font-semibold text-sm flex items-center gap-2 shadow-lg"
                        >
                          <svg
                            className="w-4 h-4"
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
                          Download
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
            <div className="bg-white rounded-3xl border border-gray-100 p-16 flex flex-col items-center justify-center text-center space-y-4 shadow-sm">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-2">
                <svg
                  className="w-8 h-8 text-gray-400"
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
              <h3 className="text-xl font-semibold text-gray-900">
                No photos yet
              </h3>
              <p className="text-gray-500 max-w-sm">
                Upload a selfie above to scan the event and find all the photos
                you appear in.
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
