import React from "react";

export default function Footer() {
  return (
    <footer className="border-t border-black/5 bg-white/70 py-4">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-(--app-muted)">
        <span>GrabMyPics</span>
        <div className="flex flex-wrap items-center gap-4">
          <span>Room</span>
          <span>Create</span>
          <span>Join</span>
          <span>Settings</span>
        </div>
      </div>
    </footer>
  );
}
