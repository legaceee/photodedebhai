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
      toast.success("Case file link copied to clipboard!");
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
      toast.success("QR evidence downloaded successfully!");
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
        className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.98, y: 10, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.98, y: 10, opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="relative w-full max-w-[420px] bg-noir-card rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden border border-noir-border/80 flex flex-col font-detective-body text-slate-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Glowing Top line */}
          <div className="h-[2px] bg-gradient-to-r from-transparent via-noir-accent to-transparent" />
          
          <button
            className="absolute top-4 right-4 p-1.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-colors z-10 cursor-pointer"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <div className="flex items-center gap-2 text-noir-accent font-bold text-xs tracking-widest uppercase mb-1 font-detective-title">
                <Share2 className="w-3.5 h-3.5" />
                TRANSMIT CASE ACCESS
              </div>
              <h2 className="text-2xl font-black text-white tracking-tight leading-tight uppercase font-detective-title truncate">
                {roomTitle || "Case Folder"}
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Provide secure portal entry to partners. Anyone with the code or link can check their matching profiles.
              </p>
            </div>

            {/* Link Input Section */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-detective-title">
                <Link2 className="w-3.5 h-3.5 text-noir-accent" />
                Direct join link
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={joinLink}
                  className="flex-1 bg-noir-dark rounded-xl border border-noir-border/60 px-4 py-3 text-xs text-slate-300 font-mono outline-none"
                />
                <button
                  onClick={handleCopy}
                  className="bg-noir-accent hover:bg-noir-accent-hover text-noir-dark p-3 rounded-xl transition-all active:scale-95 flex items-center justify-center min-w-[48px] cursor-pointer shadow-md"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-noir-dark" />
                  ) : (
                    <Copy className="w-5 h-5 text-noir-dark" />
                  )}
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 py-1">
              <div className="h-px flex-1 bg-noir-border/40" />
              <span className="text-[10px] uppercase tracking-widest font-extrabold text-noir-muted font-detective-title">
                OR SCAN EVIDENCE QR
              </span>
              <div className="h-px flex-1 bg-noir-border/40" />
            </div>

            {/* QR Code Section */}
            <div className="flex flex-col items-center gap-4 bg-noir-dark/45 p-6 rounded-2xl border border-noir-border/40">
              <div className="bg-white p-3 rounded-2xl flex items-center justify-center shadow-lg border border-noir-border/10">
                {qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt={`QR Code for ${roomCode}`}
                    className="w-40 h-40 object-contain"
                  />
                ) : (
                  <div className="w-40 h-40 bg-noir-card rounded-xl animate-pulse flex items-center justify-center">
                    <QrCode className="w-8 h-8 text-noir-muted" />
                  </div>
                )}
              </div>
              
              <button
                onClick={downloadQRCode}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-noir-card hover:bg-noir-dark border border-noir-border text-slate-300 hover:text-white font-bold rounded-xl text-xs transition-all shadow-md active:scale-95 cursor-pointer font-detective-title uppercase tracking-wider"
              >
                <Download className="w-4 h-4 text-noir-accent" />
                Download QR Code
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
