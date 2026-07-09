"use client";

import { useState } from "react";
import { Eye, EyeOff, User, Mail, ShieldAlert, KeyRound } from "lucide-react";
import { apiUrl } from "../lib/backend";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function Signup() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error("Decryption key mismatch! Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(apiUrl("/auth/signup"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.ok) {
        toast.success("Dossier created successfully! Please authenticate.");
      } else {
        toast.error(data.message || "Enlistment failed.");
      }
    } catch {
      toast.error("Something went wrong during dossier setup.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="w-full flex flex-col gap-4 font-detective-body text-slate-200" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="username" className="text-xs font-bold text-slate-400 tracking-widest uppercase font-detective-title flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-noir-accent" />
          Investigator ID / Username
        </label>
        <input
          type="text"
          placeholder="Choose username (min 3 chars)"
          id="username"
          className="p-3 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(245,158,11,0.05)] font-mono"
          onChange={handleChange}
          value={formData.username}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-bold text-slate-400 tracking-widest uppercase font-detective-title flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-noir-accent" />
          Secure Email Address
        </label>
        <input
          type="email"
          id="email"
          value={formData.email}
          placeholder="Enter email address"
          className="p-3 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(245,158,11,0.05)] font-mono"
          onChange={handleChange}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-xs font-bold text-slate-400 tracking-widest uppercase font-detective-title flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5 text-noir-accent" />
          Create Passkey
        </label>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder="Enter secure password"
            value={formData.password}
            className="w-full p-3 pr-10 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(245,158,11,0.05)] font-mono"
            onChange={handleChange}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 text-slate-500 hover:text-slate-300 transition-colors p-1 rounded-md"
          >
            {showPassword ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="confirmPassword" className="text-xs font-bold text-slate-400 tracking-widest uppercase font-detective-title flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-noir-accent" />
          Confirm Passkey
        </label>
        <div className="relative flex items-center">
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            placeholder="Re-enter password"
            className="w-full p-3 pr-10 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600 focus:shadow-[0_0_15px_rgba(245,158,11,0.05)] font-mono"
            onChange={handleChange}
            value={formData.confirmPassword}
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 text-slate-500 hover:text-slate-300 transition-colors p-1 rounded-md"
          >
            {showConfirmPassword ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="flex gap-3 items-start mt-2">
        <input 
          type="checkbox" 
          id="terms" 
          className="mt-1 accent-noir-accent cursor-pointer w-4 h-4 border border-noir-border bg-noir-card rounded" 
          required 
        />
        <label htmlFor="terms" className="text-xs text-noir-muted leading-snug cursor-pointer select-none">
          I agree to the Terms of Investigation and Privacy Protocol.
        </label>
      </div>

      <motion.button 
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        disabled={loading}
        type="submit"
        className="w-full p-4 mt-3 bg-noir-accent text-noir-dark hover:bg-noir-accent-hover font-black font-detective-title rounded-xl transition-all cursor-pointer shadow-lg shadow-noir-accent/10 tracking-widest disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center uppercase text-xs"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-noir-dark border-t-transparent rounded-full animate-spin" />
        ) : (
          "CREATE PROTOCOL DOSSIER"
        )}
      </motion.button>
    </form>
  );
}
