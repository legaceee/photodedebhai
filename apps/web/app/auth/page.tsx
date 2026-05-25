"use client";
import Image from "next/image";
import phone from "../../public/phonetransparent.webp";
import { useState } from "react";

export default function Page() {
  const [active, setActive] = useState("login");
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <div className="w-full relative hidden overflow-hidden bg-black lg:col-span-7 lg:flex">
        <div className="absolute inset-0 bg-linear-to-br from-black via-[#2b1749] to-black" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-[radial-gradient(ellipse_at_center,rgba(147,51,234,0.45),rgba(0,0,0,0)_60%)]" />

        <div className="relative z-10 flex w-full flex-col justify-center px-12 text-white max-w-2xl mx-auto">
          <div className="mb-6 text-sm font-semibold tracking-wider text-white/70">
            photodedebhai
          </div>
          <h1 className="text-5xl font-bold leading-tight">
            Discovery powered by
            <span className="text-purple-400 ml-2">intelligence</span>
          </h1>
          <p className="mt-6 max-w-md text-white">
            Join a community where AI connects your vision with the perfect
            audience. Effortless sharing, premium exposure.
          </p>
        </div>

        {/* Phone Image */}
        <Image
          src={phone}
          className="absolute bottom-0 left-1/2 h-[86%] w-auto -translate-x-1/2 object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.6)]"
          width={1200}
          height={1200}
          alt=""
          priority
        />
      </div>

      {/* RIGHT SIDE */}
      <div className="col-span-12 flex items-center justify-center px-6 lg:col-span-5">
        <div className="w-full max-w-md flex flex-col gap-8">
          {/* Heading */}
          <div className="flex flex-col gap-3">
            <h1 className="text-4xl font-semibold tracking-tight text-[#111827]">
              Welcome back
            </h1>

            <p className="text-[17px] leading-7 text-gray-500">
              Please enter your details to continue your journey.
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              className={`flex-1 pb-3 text-sm font-medium transition ${
                active === "login"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500"
              }`}
              onClick={() => setActive("login")}
            >
              Login
            </button>

            <button
              className={`flex-1 pb-3 text-sm font-medium transition ${
                active === "signup"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-500"
              }`}
              onClick={() => setActive("signup")}
            >
              Sign Up
            </button>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 h-14 rounded-2xl border border-gray-200 bg-white flex items-center justify-center gap-3 text-sm font-medium shadow-sm">
              <img src="/google.svg" className="w-5 h-5" />
              Google
            </button>

            <button className="flex-1 h-14 rounded-2xl border border-gray-200 bg-white flex items-center justify-center gap-3 text-sm font-medium shadow-sm">
              <img src="/github.svg" className="w-5 h-5" />
              Github
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />

            <span className="text-xs uppercase tracking-wide text-gray-400">
              Or continue with email
            </span>

            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <form className="w-full flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label>Username</label>
              <input
                type="text"
                placeholder="Enter yout username"
                className="p-2 bg-white text-black/50 border border-gray-200 rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label>Email</label>
              <input
                type="email"
                placeholder="Enter yout email"
                className="p-2 bg-white text-black/50 border border-gray-200 rounded-xl"
              />
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <label>Password</label>
                <div className="text-blue-300">Forgot password?</div>
              </div>
              <input
                type="password"
                placeholder="Enter your password"
                className="p-2 bg-white text-black/50 border border-gray-200 rounded-xl"
              />
            </div>
            <button className="p-4 bg-blue-500 border rounded-xl text-white">
              Sign in
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
