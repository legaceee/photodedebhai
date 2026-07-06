"use client";
import React from "react";
import Link from "next/link";
import { Camera } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/auth") {
    return null;
  }

  return (
    <footer className="w-full bg-noir-dark border-t border-noir-border/30 py-8 mt-auto font-detective-body">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
        
        <div className="flex items-center gap-2 text-white">
          <Camera className="w-5 h-5 text-noir-accent" />
          <span className="font-bold tracking-wider text-noir-accent font-detective-title uppercase text-sm">photoDedeBhai</span>
        </div>

        <div className="flex gap-6 text-xs font-bold text-slate-400 font-detective-title tracking-wider uppercase">
          <Link href="/rooms" className="hover:text-noir-accent transition-colors">
            Archive
          </Link>
          <Link href="/rooms" className="hover:text-noir-accent transition-colors">
            New Case
          </Link>
          <Link href="/rooms" className="hover:text-noir-accent transition-colors">
            Enlist
          </Link>
          <Link href="/settings" className="hover:text-noir-accent transition-colors">
            Credentials
          </Link>
        </div>

        <div className="text-xs text-noir-muted font-mono uppercase tracking-wider">
          &copy; {new Date().getFullYear()} photoDedeBhai. File System Protocol.
        </div>
      </div>
    </footer>
  );
}
