"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, QrCode, Download, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";

interface ShareModalProps {
  roomCode: string;
  roomTitle: string;
  onClose: () => void;
}

export default function ShareModal({
  roomCode,
  roomTitle,
  onClose,
}: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [joinLink, setJoinLink] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setJoinLink(`${window.location.origin}/join/${roomCode.toLowerCase()}`);
    }
  }, [roomCode]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinLink);
      setCopied(true);
      toast.success("Join link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy link.");
    }
  };

  const downloadQRCode = async () => {
    try {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(joinLink)}`;
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${roomCode.toLowerCase()}_qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(blobUrl);
      toast.success("QR Code downloaded successfully!");
    } catch (error) {
      toast.error("Failed to download QR code.");
    }
  };

  const qrImageUrl = joinLink
    ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(joinLink)}`
    : "";

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-md p-4 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.98, y: 10, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.98, y: 10, opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="relative w-full max-w-[420px] bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] overflow-hidden border border-gray-100 flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Banner */}
          <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
          
          <button
            className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors z-10"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs tracking-wider uppercase mb-1">
                <Share2 className="w-4 h-4" />
                Share Event Room
              </div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
                {roomTitle || "Invite Squad"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Anyone with the link or QR code can join, scan their selfie, and instantly see their matches.
              </p>
            </div>

            {/* Unique Link Section */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-gray-400" />
                Direct Join Link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={joinLink}
                  className="flex-1 bg-gray-50 rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-600 font-medium outline-none"
                />
                <button
                  onClick={handleCopy}
                  className="bg-black hover:bg-gray-800 text-white p-3 rounded-xl transition-all active:scale-95 flex items-center justify-center min-w-[48px]"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-green-400" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 py-2">
              <div className="h-px flex-1 bg-gray-100" />
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-gray-400">
                Or Scan QR
              </span>
              <div className="h-px flex-1 bg-gray-100" />
            </div>

            {/* QR Code Section */}
            <div className="flex flex-col items-center gap-4 bg-gray-50/50 p-6 rounded-2xl border border-gray-100/80">
              <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200/50 flex items-center justify-center">
                {qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt={`QR Code for ${roomCode}`}
                    className="w-44 h-44 object-contain"
                  />
                ) : (
                  <div className="w-44 h-44 bg-gray-100 rounded-xl animate-pulse flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-gray-300" />
                  </div>
                )}
              </div>
              
              <button
                onClick={downloadQRCode}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-bold rounded-xl text-sm transition-all shadow-sm active:scale-95"
              >
                <Download className="w-4 h-4" />
                Download QR Code
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
