"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Aperture } from "lucide-react";
import reception from "../public/reception.webp";
import Signin from "./components/Signin";
import Signup from "./components/Signup";

function LandingPageContent() {
  const searchParams = useSearchParams();
  const [active, setActive] = useState<"login" | "signup">(
    searchParams.get("tab") === "signup" ? "signup" : "login",
  );

  useEffect(() => {
    setActive(searchParams.get("tab") === "signup" ? "signup" : "login");
  }, [searchParams]);

  const signingUp = active === "signup";

  return (
    <main className="grid min-h-dvh bg-paper lg:grid-cols-[1.18fr_1fr]">
      <section className="hidden border-r border-line lg:grid lg:place-items-center lg:px-16 lg:py-7 xl:px-22">
        <div className="w-full max-w-[640px]">
          <h2 className="font-editorial text-[clamp(2.75rem,5.2vw,5.5rem)] leading-[0.95] tracking-[-0.06em]">
            All the photos.
            <br />
            <em className="font-normal text-accent">One room.</em>
          </h2>
          <p className="mt-4 max-w-[34ch] leading-relaxed text-muted">
            Share a room code with your guests. They can use a selfie to find
            the photos they are in.
          </p>
          <figure className="mt-[clamp(1rem,4vh,2rem)] bg-surface p-2.5 shadow-[0_8px_30px_#48382316]">
            <div className="relative h-[clamp(11rem,42vh,26rem)]">
              <Image
                src={reception}
                alt="Friends laughing together at a wedding reception"
                fill
                sizes="(min-width: 1280px) 580px, (min-width: 1024px) 42vw, 1px"
                className="object-cover"
              />
            </div>
          </figure>
        </div>
      </section>

      <section
        className="auth-panel grid place-items-center min-w-0 bg-surface px-5 py-5 sm:px-10 lg:py-6"
        aria-labelledby="auth-heading"
      >
        <div className="w-full max-w-[360px]">
          <div className="auth-brand mb-[clamp(0.7rem,3.5vh,1.8rem)] flex items-center gap-2 text-sm font-semibold tracking-tight">
            <Aperture className="size-5 text-accent" aria-hidden="true" />
            photoDedeBhai
          </div>
          <h1
            id="auth-heading"
            className="font-editorial text-[clamp(1.7rem,4vh,2.5rem)] leading-tight tracking-[-0.045em]"
          >
            {signingUp ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {signingUp
              ? "Create or join a room to share event photos."
              : "Sign in to open your photo rooms."}
          </p>
          <div
            className="mt-[clamp(0.65rem,2vh,1.15rem)] mb-[clamp(0.65rem,2vh,1.15rem)] flex gap-5 border-b border-line"
            aria-label="Account options"
          >
            <button
              type="button"
              className="auth-tab"
              aria-pressed={!signingUp}
              onClick={() => setActive("login")}
            >
              Sign in
            </button>
            <button
              type="button"
              className="auth-tab"
              aria-pressed={signingUp}
              onClick={() => setActive("signup")}
            >
              Sign up
            </button>
          </div>
          {signingUp ? (
            <Signup onSuccess={() => setActive("login")} />
          ) : (
            <Signin />
          )}
        </div>
      </section>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-paper" />}>
      <LandingPageContent />
    </Suspense>
  );
}
