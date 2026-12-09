"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useUserStore } from "../store/useUserStore";
import { apiUrl } from "../lib/backend";
import { toast } from "sonner";

export default function Signin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const fetchUser = useUserStore((state) => state.fetchUser);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch(apiUrl("/auth/signin"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          username: identifier,
          email: identifier,
          password,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        toast.error(data.message || "Could not sign in.");
        return;
      }

      toast.success("Signed in. Welcome back!");
      await fetchUser();
      let destination = "/rooms";
      try {
        const target = new URL(
          searchParams.get("redirect") || destination,
          window.location.origin,
        );
        if (
          target.origin === window.location.origin &&
          !target.pathname.startsWith("//")
        ) {
          destination = target.pathname + target.search + target.hash;
        }
      } catch {
        // A malformed invite link still lets the user open their rooms.
      }
      router.push(destination);
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="identifier">Username or email</label>
        <input
          id="identifier"
          className="auth-input"
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          autoComplete="username"
          required
        />
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            className="auth-input pr-11"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
          <button
            type="button"
            className="auth-password-toggle"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        className="button-primary mt-1 w-full"
        disabled={loading}
      >
        {loading ? "Signing in..." : "Sign in"}
      </button>
    </form>
  );
}
