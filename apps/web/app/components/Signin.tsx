"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Shield, KeyRound } from "lucide-react";
import { useUserStore } from "../store/useUserStore";
import { apiUrl } from "../lib/backend";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Signin() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const fetchUser = useUserStore((state) => state.fetchUser);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(apiUrl("/auth/signin"), {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: identifier,
          email: identifier,
          password: password,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Access Granted. Welcome back, agent.");
        await fetchUser();

        const params = new URLSearchParams(window.location.search);
        const redirect = params.get("redirect") || "/rooms";
        router.push(redirect);
      } else {
        toast.error(data.message || "Decryption failed. Invalid credentials.");
      }
    } catch {
      toast.error("Security alert: connection intercept failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="w-full flex flex-col gap-5 font-detective-body text-slate-200" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-2">
        <label htmlFor="identifier" className="text-xs font-bold text-slate-400 tracking-widest uppercase font-detective-title flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-noir-accent" />
          Investigator ID / Email
        </label>
        <div className="relative flex items-center">
          <input
            type="text"
            placeholder="Enter username or email address"
            id="identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="w-full p-3.5 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(245,158,11,0.05)] font-mono"
            required
            autoComplete="username"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center">
          <label htmlFor="password" className="text-xs font-bold text-slate-400 tracking-widest uppercase font-detective-title flex items-center gap-1.5">
            <KeyRound className="w-3.5 h-3.5 text-noir-accent" />
            Passkey / Password
          </label>
          <button
            type="button"
            className="text-[10px] text-noir-accent hover:text-noir-accent-hover font-bold cursor-pointer transition-colors font-detective-title tracking-wider uppercase"
          >
            FORGOT PASSKEY?
          </button>
        </div>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter secure password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3.5 pr-12 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(245,158,11,0.05)] font-mono"
            required
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 text-slate-500 hover:text-slate-300 transition-colors p-1 rounded-md hover:bg-white/5"
          >
            {showPassword ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        disabled={loading}
        className="w-full p-4 mt-3 bg-noir-accent text-noir-dark hover:bg-noir-accent-hover font-black font-detective-title rounded-xl transition-all cursor-pointer shadow-lg shadow-noir-accent/10 tracking-widest disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center uppercase text-xs"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-noir-dark border-t-transparent rounded-full animate-spin" />
        ) : (
          "DECRYPT & AUTHORIZE"
        )}
      </motion.button>
    </form>
  );
}
