"use client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
interface roomProp {
  roomTitle: string;
  code: string;
}

export default function Card({ roomTitle, code }: roomProp) {
  const router = useRouter();
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="group relative flex flex-col justify-between bg-noir-card border border-noir-border/60 rounded-2xl p-5 cursor-pointer hover:border-noir-accent/40 hover:shadow-[0_0_24px_rgba(245,158,11,0.08)] transition-all duration-300 overflow-hidden"
      onClick={() => {
        router.replace(`/room/${code}`);
      }}
    >
      {/* Top accent line on hover */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-noir-accent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="flex items-start justify-between">
        <div className="flex gap-4">
          {/* Dossier icon */}
          <div className="w-11 h-11 rounded-xl bg-noir-accent/10 border border-noir-accent/20 flex items-center justify-center shrink-0 group-hover:bg-noir-accent/15 transition-colors">
            <svg className="w-5 h-5 text-noir-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <div className="flex flex-col pt-1 min-w-0">
            <h3 className="text-sm font-bold text-white leading-tight truncate font-detective-body">{roomTitle}</h3>
            <p className="mt-1.5 text-[10px] font-mono tracking-[0.15em] text-noir-accent uppercase border border-noir-accent/30 bg-noir-accent/10 px-1.5 py-0.5 rounded w-fit">
              {code}
            </p>
          </div>
        </div>
        <div className="bg-noir-dark/50 text-slate-500 p-2 rounded-xl group-hover:bg-noir-accent/15 group-hover:text-noir-accent transition-all duration-200 shrink-0">
          <span className="sr-only">Open Case</span>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-noir-border/40 flex items-center justify-between">
        <span className="text-[10px] text-slate-500 font-detective-title uppercase tracking-wider">Case File</span>
        <span className="text-[10px] text-slate-600 font-mono">OPEN →</span>
      </div>
    </motion.div>
  );
}

