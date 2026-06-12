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
    <footer className="w-full bg-white border-t border-gray-100 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
        
        <div className="flex items-center gap-2 text-gray-900">
          <Camera className="w-5 h-5 text-purple-600" />
          <span className="font-bold tracking-tight text-purple-600">photoDedeBhai</span>
        </div>

        <div className="flex gap-6 text-sm font-medium text-gray-500">
          <Link href="/rooms" className="hover:text-purple-600 transition-colors">
            Rooms
          </Link>
          <Link href="#" className="hover:text-purple-600 transition-colors">
            Create Event
          </Link>
          <Link href="#" className="hover:text-purple-600 transition-colors">
            Join Event
          </Link>
          <Link href="/settings" className="hover:text-purple-600 transition-colors">
            Settings
          </Link>
        </div>

        <div className="text-sm text-gray-400">
          &copy; {new Date().getFullYear()} photoDedeBhai. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
