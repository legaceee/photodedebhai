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
        <h2 className="text-2xl font-bold tracking-wider text-white font-detective-title uppercase">Index Event Evidence</h2>
        <p className="text-slate-400 text-sm font-detective-body">
          Upload all photos from the event. AI will automatically detect faces and tag all subjects.
        </p>
      </div>

      <motion.div
        className={`relative border-2 border-dashed rounded-3xl p-12 transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
          isDragActive 
            ? "border-noir-accent bg-noir-accent/5" 
            : "border-noir-border hover:border-noir-accent/40 bg-noir-card/30 hover:bg-noir-card/50"
        }`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={uploading}
        />
        <div className="bg-noir-accent/10 border border-noir-accent/20 p-4 rounded-full mb-4">
          <UploadCloud className="w-8 h-8 text-noir-accent" />
        </div>
        <h3 className="text-base font-bold mb-2 text-white font-detective-title uppercase tracking-wider">Drop files or click to upload</h3>
        <p className="text-sm text-slate-500 max-w-sm font-detective-body">
          High resolution photos work best for face detection. Multiple files supported.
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
              <h4 className="font-bold text-white font-detective-title uppercase text-sm tracking-wider">
                Selected ({previews.length})
              </h4>
              <button 
                onClick={() => {
                  setSelectedFiles([]);
                  setPreviews([]);
                }}
                className="text-xs text-red-400 hover:text-red-300 font-bold uppercase tracking-wider font-detective-title cursor-pointer"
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
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="relative group aspect-square rounded-xl overflow-hidden border border-noir-border/60 hover:border-noir-accent/40 transition-all"
                >
                  <img src={url} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                  {!uploading && (
                    <button
                      onClick={() => removeFile(index)}
                      className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/80"
                    >
                      <X className="w-3 h-3" />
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
                <div className="space-y-3">
                  <div className="flex justify-between text-xs font-bold text-slate-300 font-detective-title uppercase tracking-wider">
                    <span>Uploading & Indexing...</span>
                    <span className="text-noir-accent">{progress}%</span>
                  </div>
                  <div className="h-2 w-full bg-noir-dark rounded-full overflow-hidden border border-noir-border/50">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-noir-accent to-amber-300"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ ease: "linear" }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  onClick={upload}
                  className="w-full py-4 bg-noir-accent text-noir-dark rounded-2xl font-bold text-sm hover:bg-noir-accent-hover transition-all shadow-lg active:scale-[0.98] font-detective-title uppercase tracking-wider cursor-pointer"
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
