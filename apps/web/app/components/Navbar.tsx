"use client";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useUserStore } from "../store/useUserStore";
import { Camera, LogOut, Settings, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";

export default function Navbar({ room = false }) {
  const { user, setUser } = useUserStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isRoomsPage = pathname?.includes("/rooms");

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      
      setUser(null);
      router.push("/login");
    } catch (e) {
      console.log(e);
    }
  };

  if (pathname === "/" || pathname === "/auth") {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-lg border-b border-gray-100 shadow-sm transition-all">
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        
        {/* Logo Section */}
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => router.push("/rooms")}
        >
          <div className="bg-gradient-to-tr from-purple-600 to-pink-500 text-white p-2 rounded-xl group-hover:scale-105 group-hover:rotate-6 transition-transform shadow-lg shadow-purple-500/30">
            <Camera className="w-5 h-5" />
          </div>
          <span className="font-black text-2xl tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500 group-hover:from-pink-500 group-hover:to-purple-600 transition-all hidden sm:block">
            photoDedeBhai
          </span>
        </div>

        {/* Center Links (Desktop) */}
        <div className="hidden md:flex items-center gap-8">
          <Link 
            href="/rooms"
            className={`text-sm font-semibold transition-colors ${
              isRoomsPage ? "text-purple-600" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            My Rooms
          </Link>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {room && (
            <button
              onClick={() => router.push("/rooms")}
              className="text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors sm:hidden"
            >
              Rooms
            </button>
          )}

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <div 
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <div className="hidden sm:block text-right group-hover:opacity-80 transition-opacity">
                  <p className="text-sm font-bold text-gray-900 leading-none">{user.username}</p>
                </div>
                <div className="relative w-10 h-10 rounded-full bg-gradient-to-tr from-purple-100 to-purple-50 border-2 border-white shadow-sm flex items-center justify-center overflow-hidden shrink-0 group-hover:shadow-md transition-shadow">
                  {user.profilePhotUrl ? (
                    <Image
                      src={user.profilePhotUrl}
                      alt={user.username}
                      className="w-full h-full object-cover"
                      fill
                    />
                  ) : (
                    <span className="text-sm font-bold text-purple-700 uppercase">
                      {user.username.substring(0, 2)}
                    </span>
                  )}
                </div>
              </div>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {isDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden"
                  >
                    <div className="p-4 border-b border-gray-50 bg-gray-50/50">
                      <p className="font-semibold text-gray-900 truncate">{user.username}</p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">{user.email}</p>
                    </div>
                    <div className="p-2 space-y-1">
                      <Link
                        href="/settings"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-700 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Log out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex gap-2">
              <button 
                onClick={() => router.push("/login")}
                className="text-sm font-bold text-gray-700 hover:text-gray-900 px-3 py-2 transition-colors"
              >
                Log in
              </button>
              <button 
                onClick={() => router.push("/signup")}
                className="text-sm font-bold bg-purple-600 text-white px-4 py-2 rounded-xl hover:bg-purple-700 transition-all shadow-md hover:shadow-lg active:scale-95 hidden sm:block"
              >
                Sign up
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
