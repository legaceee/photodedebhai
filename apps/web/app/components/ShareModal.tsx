/* eslint-disable @next/next/no-img-element -- The QR image is already served at its display size. */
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
      setJoinLink(`${window.location.origin}/join/${encodeURIComponent(roomCode)}`);
    }
  }, [roomCode]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(joinLink);
      setCopied(true);
      toast.success("Room link copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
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
      toast.success("QR code downloaded.");
    } catch {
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
        className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] flex items-center justify-center bg-black/75 p-4 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.98, y: 10, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.98, y: 10, opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="relative w-full max-w-[420px] bg-surface rounded-lg shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden border border-line/80 flex flex-col font-sans text-ink"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-room-title"
          onClick={(e) => e.stopPropagation()}
        >
          
          <button
            className="absolute top-4 right-4 p-1.5 text-muted hover:text-ink hover:bg-paper rounded-xl transition-colors z-10 cursor-pointer"
            onClick={onClose}
            aria-label="Close share dialog"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-accent font-bold text-xs mb-1">
                <Share2 className="w-3.5 h-3.5" />
                Share room
              </div>
              <h2 id="share-room-title" className="font-editorial text-3xl tracking-tight truncate">
                {roomTitle || "Photo room"}
              </h2>
              <p className="text-xs text-muted mt-1 leading-relaxed">
                Share the link or QR code with your guests.
              </p>
            </div>

            {/* Link Input Section */}
            <div className="space-y-2">
              <label htmlFor="room-link" className="text-xs font-bold text-muted flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-accent" />
                Direct join link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  id="room-link"
                  value={joinLink}
                  className="min-w-0 flex-1 bg-paper rounded-xl border border-line/60 px-4 py-3 text-xs text-ink font-mono outline-none"
                />
                <button
                  onClick={handleCopy}
                  aria-label="Copy room link"
                  className="bg-accent hover:bg-accent-hover text-on-accent p-3 rounded-xl transition-colors active:scale-95 flex items-center justify-center min-w-[48px] cursor-pointer shadow-md"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-on-accent" />
                  ) : (
                    <Copy className="w-5 h-5 text-on-accent" />
                  )}
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 py-1">
              <div className="h-px flex-1 bg-line/40" />
              <span className="text-[10px] font-extrabold text-muted">
                Or scan the QR code
              </span>
              <div className="h-px flex-1 bg-line/40" />
            </div>

            {/* QR Code Section */}
            <div className="flex flex-col items-center gap-4 bg-paper/45 p-6 rounded-lg border border-line/40">
              <div className="bg-white p-3 rounded-lg flex items-center justify-center shadow-lg border border-line/10">
                {qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt={`QR Code for ${roomCode}`}
                    className="w-40 h-40 object-contain"
                  />
                ) : (
                  <div className="w-40 h-40 bg-surface rounded-xl animate-pulse flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-muted" />
                  </div>
                )}
              </div>
              
              <button
                onClick={downloadQRCode}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-surface hover:bg-paper border border-line text-ink hover:text-ink font-bold rounded-xl text-xs transition-colors shadow-md active:scale-95 cursor-pointer"
              >
                <Download className="w-4 h-4 text-accent" />
                Download QR Code
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
