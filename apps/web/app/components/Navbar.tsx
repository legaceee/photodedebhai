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
    <header className="sticky top-0 z-50 w-full bg-noir-dark/85 backdrop-blur-md border-b border-noir-border/30 shadow-md transition-all font-detective-body">
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        
        {/* Logo Section */}
        <div 
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => router.push("/rooms")}
        >
          <div className="bg-noir-accent/10 border border-noir-accent/30 text-noir-accent p-2 rounded-xl group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-lg shadow-noir-accent/5">
            <Camera className="w-5 h-5" />
          </div>
          <span className="font-black text-lg sm:text-xl tracking-wider text-white font-detective-title uppercase group-hover:text-noir-accent transition-colors hidden sm:block">
            photoDedeBhai
          </span>
        </div>

        {/* Center Links (Desktop) */}
        <div className="hidden md:flex items-center gap-8">
          <Link 
            href="/rooms"
            className={`text-xs tracking-widest font-bold uppercase transition-colors font-detective-title ${
              isRoomsPage ? "text-noir-accent" : "text-slate-400 hover:text-white"
            }`}
          >
            CASE ARCHIVE
          </Link>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {room && (
            <button
              onClick={() => router.push("/rooms")}
              className="text-xs font-bold tracking-wider text-slate-400 hover:text-white uppercase transition-colors sm:hidden font-detective-title"
            >
              ARCHIVE
            </button>
          )}

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <div 
                className="flex items-center gap-3 cursor-pointer group"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <div className="hidden sm:block text-right group-hover:opacity-85 transition-opacity">
                  <p className="text-sm font-bold text-white leading-none">{user.username}</p>
                </div>
                <div className="relative w-10 h-10 rounded-full bg-noir-card border-2 border-noir-border shadow-sm flex items-center justify-center overflow-hidden shrink-0 group-hover:shadow-md transition-shadow">
                  {user.profilePhotUrl ? (
                    <Image
                      src={user.profilePhotUrl}
                      alt={user.username}
                      className="w-full h-full object-cover"
                      fill
                    />
                  ) : (
                    <span className="text-xs font-bold text-noir-accent uppercase font-detective-title">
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
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-3 w-56 bg-noir-card rounded-2xl shadow-xl border border-noir-border overflow-hidden"
                  >
                    <div className="p-4 border-b border-noir-border bg-noir-dark/50">
                      <p className="font-semibold text-white truncate font-detective-title text-sm">{user.username}</p>
                      <p className="text-[10px] font-mono text-noir-muted truncate mt-0.5 uppercase tracking-wider">{user.email}</p>
                    </div>
                    <div className="p-2 space-y-1">
                      <Link
                        href="/settings"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-300 hover:text-noir-accent hover:bg-noir-accent/10 rounded-xl transition-all"
                      >
                        <Settings className="w-4 h-4" />
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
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
            <div className="flex items-center gap-4">
              <button 
                onClick={() => router.push("/login")}
                className="text-xs font-bold tracking-wider text-slate-400 hover:text-white uppercase px-3 py-2 transition-colors font-detective-title cursor-pointer"
              >
                Log in
              </button>
              <button 
                onClick={() => router.push("/signup")}
                className="text-xs font-bold tracking-wider bg-noir-accent text-noir-dark px-4 py-2.5 rounded-xl hover:bg-noir-accent-hover transition-all shadow-md active:scale-95 hidden sm:block font-detective-title uppercase cursor-pointer"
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

