/* eslint-disable @next/next/no-img-element */
"use client";
import { useUserStore } from "../store/useUserStore";
import { Shield, ShieldAlert, User, Mail, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export default function SettingsPage() {
  const { user } = useUserStore();

  return (
    <div className="min-h-screen bg-noir-dark flex flex-col font-detective-body dossier-grid text-slate-100">
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        
        <div className="space-y-2">
          <div className="inline-flex items-center rounded-md border border-noir-accent/30 bg-noir-accent/10 px-2.5 py-0.5 text-xs font-bold text-noir-accent tracking-wider uppercase font-detective-title">
            <Shield className="w-3.5 h-3.5 mr-1.5" />
            Security Profile
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-detective-title uppercase">INVESTIGATOR CONFIG</h1>
          <p className="text-slate-400 text-sm">Manage your classified profile settings and preferences.</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-noir-card rounded-3xl border border-noir-border/60 overflow-hidden shadow-2xl"
        >
          <div className="p-6 sm:p-8 space-y-8">
            {/* Profile Section */}
            <div className="space-y-6">
              <h2 className="text-sm font-bold text-white font-detective-title uppercase tracking-wider flex items-center gap-2">
                <User className="w-4 h-4 text-noir-accent" />
                CLASSIFIED DOSSIER INFO
              </h2>
              
              <div className="flex flex-col sm:flex-row items-center gap-6 bg-noir-dark/50 p-6 rounded-2xl border border-noir-border/40">
                <div className="w-20 h-20 rounded-full bg-noir-card flex items-center justify-center text-xl font-bold text-noir-accent overflow-hidden border border-noir-border shadow-inner font-detective-title">
                  {user?.profilePhotUrl ? (
                    <img src={user.profilePhotUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    user?.username?.substring(0, 2).toUpperCase() || "ID"
                  )}
                </div>
                <div className="space-y-2 text-center sm:text-left">
                  <button className="px-4 py-2 bg-noir-accent hover:bg-noir-accent-hover text-noir-dark rounded-xl text-xs font-bold font-detective-title uppercase tracking-wider transition-colors cursor-pointer shadow-md">
                    Change avatar
                  </button>
                  <p className="text-[10px] text-slate-500 font-mono">CLASSIFIED CLEARANCE AVATAR • MAX SIZE 800K</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 tracking-wider uppercase font-detective-title flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-noir-accent" />
                    Investigator ID / Username
                  </label>
                  <input 
                    type="text" 
                    defaultValue={user?.username || ""} 
                    disabled
                    className="w-full bg-noir-dark/80 border border-noir-border/80 rounded-xl px-4 py-3 text-slate-400 text-sm outline-none font-mono cursor-not-allowed"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 tracking-wider uppercase font-detective-title flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-noir-accent" />
                    Secure Email address
                  </label>
                  <input 
                    type="email" 
                    defaultValue={user?.email || ""} 
                    disabled
                    className="w-full bg-noir-dark/80 border border-noir-border/80 rounded-xl px-4 py-3 text-slate-400 text-sm outline-none font-mono cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-noir-border/60" />

            {/* Danger Zone */}
            <div className="space-y-4 bg-red-950/10 border border-red-900/30 rounded-2xl p-6">
              <h2 className="text-xs font-bold text-red-500 font-detective-title uppercase tracking-widest flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-red-500" />
                DESTRUCTIVE TERMINATION ZONE
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed font-detective-body">
                Executing "Delete Account" will permanently purge your investigator dossier, delete all event memberships, and destroy your facial embeddings. This action cannot be reversed.
              </p>
              <button className="px-4 py-2.5 bg-red-900/20 hover:bg-red-900/40 border border-red-800 text-red-300 hover:text-red-200 rounded-xl text-xs font-bold font-detective-title uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-md">
                <Trash2 className="w-3.5 h-3.5" />
                Delete Dossier
              </button>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
