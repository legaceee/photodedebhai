/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Pagination from "./Pagination";
import { UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { apiUrl } from "../lib/backend";

type Props = {
  roomCode: string;
};

export const OwnerUpload = ({ roomCode }: Props) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragActive, setIsDragActive] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files) return;
    
    const newFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
    
    if (newFiles.length === 0) {
      toast.error("Please select valid image files.");
      return;
    }

    setSelectedFiles((prev) => [...prev, ...newFiles]);
    
    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => {
      const updated = [...prev];
      const urlToRevoke = updated[index];
      if (urlToRevoke) {
        URL.revokeObjectURL(urlToRevoke);
      }
      updated.splice(index, 1);
      return updated;
    });
  };

  const upload = async () => {
    if (selectedFiles.length === 0) return;
    
    try {
      setUploading(true);
      setProgress(5);
      
      const filesMetadata = selectedFiles.map((file) => ({
        filename: file.name,
        mimeType: file.type,
      }));

      const presignedRes = await fetch(
        apiUrl(`/uploads/uploads/${roomCode}/presigned-urls`),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ files: filesMetadata }),
          credentials: "include",
        }
      );

      if (!presignedRes.ok) {
        let errMsg = "Failed to generate upload authorizations";
        try {
          const errData = await presignedRes.json();
          if (errData && errData.error) errMsg = errData.error;
          else if (errData && errData.message) errMsg = errData.message;
        } catch (_) {}
        throw new Error(errMsg);
      }

      const { urls } = await presignedRes.json();
      const uploadedFilesInfo = [];
      const total = selectedFiles.length;

      for (let i = 0; i < total; i++) {
        const fileMetadata = urls[i];
        const file = selectedFiles.find(f => f.name === fileMetadata.filename) || selectedFiles[i];
        if (!file) {
          throw new Error("File not found");
        }

        try {
          const putResponse = await fetch(fileMetadata.url, {
            method: "PUT",
            headers: {
              "Content-Type": file.type,
            },
            body: file,
          });

          if (!putResponse.ok) {
            throw new Error(`Failed to upload ${file.name}`);
          }

          uploadedFilesInfo.push({
            storageKey: fileMetadata.storageKey,
            originalName: file.name,
            size: file.size,
            mimeType: file.type,
          });
        } catch (corsErr) {
          console.warn(`Direct PUT failed for ${file.name}, trying backend proxy upload...`, corsErr);
          const formData = new FormData();
          formData.append("image", file);
          const backendUploadRes = await fetch(apiUrl(`/uploads/uploads/${roomCode}`), {
            method: "POST",
            body: formData,
            credentials: "include",
          });

          if (!backendUploadRes.ok) {
            throw new Error(`Failed to upload ${file.name} even via backend.`);
          }
        }

        setProgress(Math.round(5 + ((i + 1) / total) * 85));
      }

      if (uploadedFilesInfo.length > 0) {
        const confirmRes = await fetch(
          apiUrl(`/uploads/uploads/${roomCode}/confirm`),
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ files: uploadedFilesInfo }),
            credentials: "include",
          }
        );

        if (!confirmRes.ok) {
          let errMsg = "Failed to index files on the server";
          try {
            const errData = await confirmRes.json();
            if (errData && errData.error) errMsg = errData.error;
            else if (errData && errData.message) errMsg = errData.message;
          } catch (_) {}
          throw new Error(errMsg);
        }
      }

      setProgress(100);
      toast.success(`Successfully uploaded and queued ${total} photos!`);
      
      setTimeout(() => {
        setSelectedFiles([]);
        setPreviews([]);
        setProgress(0);
      }, 1000);
      
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to upload photos. Please try again.");
      setProgress(0);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Upload Event Photos</h2>
        <p className="text-gray-500">
          Upload all photos from the event. We will automatically detect faces and notify your guests.
        </p>
      </div>

      <motion.div
        className={`relative border-2 border-dashed rounded-3xl p-12 transition-colors flex flex-col items-center justify-center text-center cursor-pointer ${
          isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400 bg-white"
        }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading}
        />
        <div className="bg-blue-100 p-4 rounded-full mb-4">
          <UploadCloud className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-xl font-semibold mb-2">Click or drag photos here</h3>
        <p className="text-sm text-gray-500 max-w-sm">
          High resolution photos work best for face detection. You can upload multiple photos at once.
        </p>
      </motion.div>

      <AnimatePresence>
        {previews.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-gray-700">
                Selected Photos ({previews.length})
              </h4>
              <button 
                onClick={() => {
                  setSelectedFiles([]);
                  setPreviews([]);
                }}
                className="text-sm text-red-500 hover:text-red-700"
                disabled={uploading}
              >
                Clear all
              </button>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {previews
                .map((url, index) => ({ url, index }))
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map(({ url, index }) => (
                <motion.div
                  key={url}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200"
                >
                  <img
                    src={url}
                    alt={`Preview ${index}`}
                    className="w-full h-full object-cover"
                  />
                  {!uploading && (
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </motion.div>
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={previews.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
            />

            <div className="pt-4">
              {uploading ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>Uploading and analyzing...</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-blue-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ ease: "linear" }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={upload}
                  className="w-full py-4 bg-black text-white rounded-2xl font-semibold text-lg hover:bg-gray-800 transition-colors shadow-lg active:scale-[0.98]"
                >
                  Upload {selectedFiles.length} {selectedFiles.length === 1 ? 'Photo' : 'Photos'}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
