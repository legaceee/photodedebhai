"use client";

import Image from "next/image";
import phone from "../public/phonetransparent.webp";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Signin from "./components/Signin";
import Signup from "./components/Signup";
import { Skeleton } from "./components/ui/Skeleton";

function LandingPageContent() {
  const searchParams = useSearchParams();
  const [active, setActive] = useState("login");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "signup" || tab === "login") {
      setActive(tab);
    }
  }, [searchParams]);

  return (
    <div className="grid min-h-screen lg:grid-cols-12 overflow-hidden bg-noir-dark font-detective-body">
      {/* LEFT SIDE */}
      <div className="w-full relative hidden overflow-hidden bg-black lg:col-span-7 lg:flex">
        <div className="absolute inset-0 bg-gradient-to-br from-noir-dark via-[#14120e] to-black" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.06),rgba(0,0,0,0)_60%)]" />
        <div className="absolute inset-0 opacity-15 dossier-grid" />

        <div className="relative z-20 flex w-full flex-col justify-center px-12 text-white max-w-2xl mx-auto pb-20">
          <div className="mb-6 text-xs font-bold tracking-widest text-amber-500 uppercase font-detective-title">
            photoDedeBhai // INVESTIGATION DIVISION
          </div>
          <h1 className="text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight font-detective-title text-white">
            EVIDENCE DETECTED BY
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 ml-3">INTELLIGENCE</span>
          </h1>
          <p className="mt-6 max-w-md text-slate-400 text-lg leading-relaxed font-detective-body">
            Upload your selfie to instantly scan evidence folders and retrieve the moments captured of you.
          </p>
        </div>

        {/* Phone Image */}
        <Image
          src={phone}
          className="absolute bottom-0 left-1/2 h-[75%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.8)] opacity-60 mix-blend-lighten"
          width={1200}
          height={1200}
          alt="App Preview"
          priority
        />
      </div>

      {/* RIGHT SIDE */}
      <div className="col-span-12 flex items-center justify-center px-6 lg:col-span-5 py-12 relative dossier-grid border-l border-noir-border/30">
        {/* Subtle scanline animation overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-noir-accent/0 via-noir-accent/[0.01] to-noir-accent/0 pointer-events-none" />
        
        <div className="w-full max-w-md flex flex-col gap-8 relative z-10">
          {/* Heading */}
          <div className="flex flex-col gap-2">
            <div className="inline-flex w-fit items-center rounded-md border border-noir-accent/30 bg-noir-accent/10 px-2.5 py-0.5 text-xs font-bold text-noir-accent tracking-wider uppercase font-detective-title">
              <span className="w-1.5 h-1.5 rounded-full bg-noir-accent mr-1.5 animate-pulse" />
              Secure Dossier Access
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white font-detective-title mt-1">
              {active === "login" ? "DECRYPT ACCESS" : "CREATE DOSSIER"}
            </h1>
            <p className="text-sm leading-relaxed text-noir-muted font-medium">
              {active === "login" 
                ? "Enter your credentials to access matching evidence." 
                : "Register a new investigator profile to enlist."}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-noir-border">
            <button
              type="button"
              className={`flex-1 pb-4 text-sm font-bold transition-all cursor-pointer font-detective-title ${
                active === "login"
                  ? "border-b-2 border-noir-accent text-noir-accent"
                  : "text-noir-muted hover:text-slate-200"
              }`}
              onClick={() => setActive("login")}
            >
              LOG IN
            </button>

            <button
              type="button"
              className={`flex-1 pb-4 text-sm font-bold transition-all cursor-pointer font-detective-title ${
                active === "signup"
                  ? "border-b-2 border-noir-accent text-noir-accent"
                  : "text-noir-muted hover:text-slate-200"
              }`}
              onClick={() => setActive("signup")}
            >
              SIGN UP
            </button>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 h-12 rounded-xl border border-noir-border bg-noir-card hover:bg-noir-dark flex items-center justify-center gap-3 text-sm font-bold shadow-sm transition-all active:scale-95 text-slate-300 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48">
                <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
                <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
                <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
                <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
              </svg>
              Google
            </button>
            <button className="flex-1 h-12 rounded-xl border border-noir-border bg-noir-card hover:bg-noir-dark flex items-center justify-center gap-3 text-sm font-bold shadow-sm transition-all active:scale-95 text-slate-300 cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 30 30">
                <path fill="#e2e8f0" d="M15,3C8.373,3,3,8.373,3,15c0,5.623,3.872,10.328,9.092,11.63C12.036,26.468,12,26.28,12,26.047v-2.051 c-0.487,0-1.303,0-1.508,0c-0.821,0-1.551-0.353-1.905-1.009c-0.393-0.729-0.461-1.844-1.435-2.526 c-0.289-0.227-0.069-0.486,0.264-0.451c0.615,0.174,1.125,0.596,1.605,1.222c0.478,0.627,0.703,0.769,1.596,0.769 c0.433,0,1.081-0.025,1.691-0.121c0.328-0.833,0.895-1.6,1.588-1.962c-3.996-0.411-5.903-2.399-5.903-5.098 c0-1.162,0.495-2.286,1.336-3.233C9.053,10.647,8.706,8.73,9.435,8c1.798,0,2.885,1.166,3.146,1.481C13.477,9.174,14.461,9,15.495,9 c1.036,0,2.024,0.174,2.922,0.483C18.675,9.17,19.763,8,21.565,8c0.732,0.731,0.381,2.656,0.102,3.594 c0.836,0.945,1.328,2.066,1.328,3.226c0,2.697-1.904,4.684-5.894,5.097C18.199,20.49,19,22.1,19,23.313v2.734 c0,0.104-0.023,0.179-0.035,0.268C23.641,24.676,27,20.236,27,15C27,8.373,21.627,3,15,3z"></path>
              </svg>
              Github
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-[1px] flex-1 bg-noir-border" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-noir-muted font-detective-title">
              {active === "login" ? "OR AUTHENTICATE DIRECTLY" : "OR ENLIST WITH CREDENTIALS"}
            </span>
            <div className="h-[1px] flex-1 bg-noir-border" />
          </div>
          
          <div className="min-h-[300px]">
            {active === "login" ? <Signin /> : <Signup />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <LandingPageContent />
    </Suspense>
  );
}
