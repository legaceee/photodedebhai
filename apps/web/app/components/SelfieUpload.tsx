
"use client";

import { useState, useCallback, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Pagination from "./Pagination";
import { Camera, Upload, X, Download, AlertCircle, DownloadCloud } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "./ui/Skeleton";
import { apiUrl } from "../lib/backend";
import { downloadImagesAsZip } from "../lib/download";

type Props = {
  roomCode: string;
};

type MatchedPhoto = {
  id: string;
  originalName: string;
  distance: number;
  imageUrl: string;
};

export const SelfieUpload = ({ roomCode }: Props) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [matchedPhotos, setMatchedPhotos] = useState<MatchedPhoto[] | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | null) => {
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error("Please select a valid image file.");
      return;
    }

    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreview(url);
    setMatchedPhotos(null); // Reset matches on new selfie
    setCurrentPage(1); // Reset page
  };

  const uploadSelfie = async () => {
    if (!selectedFile) return;

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("image", selectedFile);

      const response = await fetch(
        apiUrl(`/uploads/${roomCode}/selfie`),
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to find matches");
      }

      setMatchedPhotos(data.msg || []);
      
      if (data.msg && data.msg.length > 0) {
        toast.success(`Found ${data.msg.length} photos of you!`);
      } else {
        toast.info("No photos found of you yet. Check back later!");
      }

    } catch (error: any) {
      toast.error(error.message || "Failed to process selfie.");
    } finally {
      setUploading(false);
    }
  };

  const triggerDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      toast.error("Failed to download image");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Find Your Photos</h2>
        <p className="text-gray-500">
          Upload a clear selfie to instantly find all photos you appear in from this event.
        </p>
      </div>

      <div className="grid md:grid-cols-[350px_1fr] gap-8">
        {/* Left Column - Upload & Preview */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <AnimatePresence mode="wait">
              {!preview ? (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-[3/4] rounded-2xl border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors flex flex-col items-center justify-center cursor-pointer text-center p-6"
                >
                  <div className="bg-blue-100 p-4 rounded-full mb-4">
                    <Camera className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="font-semibold mb-1">Take or upload selfie</h3>
                  <p className="text-xs text-gray-500">Make sure your face is clearly visible</p>
                </motion.div>
              ) : (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-inner">
                    <img
                      src={preview}
                      alt="Your selfie"
                      className="w-full h-full object-cover"
                    />
                    {!uploading && (
                      <button
                        onClick={() => {
                          setPreview(null);
                          setSelectedFile(null);
                          setMatchedPhotos(null);
                        }}
                        className="absolute top-3 right-3 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full backdrop-blur-sm transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    {uploading && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                        <div className="w-10 h-10 border-4 border-white border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={uploadSelfie}
                    disabled={uploading}
                    className="w-full py-3 bg-black text-white rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                  >
                    {uploading ? "Scanning faces..." : "Find my photos"}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>

        {/* Right Column - Results */}
        <div className="bg-gray-50 rounded-3xl p-6 lg:p-8 min-h-[500px]">
          {uploading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="aspect-square rounded-2xl" />
              ))}
            </div>
          ) : matchedPhotos ? (
            matchedPhotos.length > 0 ? (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm w-full">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Found {matchedPhotos.length} photos</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Matched faces with your selfie</p>
                  </div>
                  <button
                    onClick={async () => {
                      if (!matchedPhotos || matchedPhotos.length === 0) return;
                      await downloadImagesAsZip(matchedPhotos, `event_${roomCode}`);
                    }}
                    className="inline-flex items-center gap-2 bg-black hover:bg-gray-800 text-white font-bold text-sm px-5 py-3 rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <DownloadCloud className="w-4 h-4" />
                    Download All (ZIP)
                  </button>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                  {matchedPhotos
                    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                    .map((photo, i) => (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      key={photo.id}
                      className="group relative aspect-square rounded-2xl overflow-hidden bg-white border border-gray-200"
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.originalName}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-4">
                        <button 
                          onClick={() => triggerDownload(photo.imageUrl, photo.originalName)}
                          className="bg-white/20 hover:bg-white/40 backdrop-blur-md text-white p-2 rounded-full transition-colors flex items-center justify-center gap-2 px-4"
                        >
                          <Download className="w-4 h-4" />
                          <span className="text-sm font-medium">Download</span>
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <Pagination
                  currentPage={currentPage}
                  totalItems={matchedPhotos.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setCurrentPage}
                  onItemsPerPageChange={setItemsPerPage}
                />
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-gray-500 py-12">
                <div className="bg-white p-6 rounded-full shadow-sm">
                  <AlertCircle className="w-12 h-12 text-amber-500" />
                </div>
                <div>
                  <h4 className="text-lg font-medium text-gray-900">No photos found</h4>
                  <p className="max-w-xs mx-auto mt-1">We couldn't find any matching faces in this room. The owner might not have uploaded them yet.</p>
                </div>
              </div>
            )
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-gray-400">
              <Upload className="w-12 h-12 opacity-20" />
              <p>Upload a selfie to see your photos here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
