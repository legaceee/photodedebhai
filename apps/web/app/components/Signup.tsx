"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { apiUrl } from "../lib/backend";
import { toast } from "sonner";

export default function Signup({ onSuccess }: { onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const username = String(form.get("username"));
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const confirmPassword = String(form.get("confirmPassword"));

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(apiUrl("/auth/signup"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, confirmPassword }),
      });

      if (!response.ok) {
        const data = await response.json();
        toast.error(data.message || "Could not create your account.");
        return;
      }
      toast.success("Account created. You can sign in now.");
      onSuccess();
    } catch {
      toast.error("Could not connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          className="auth-input"
          autoComplete="username"
          minLength={3}
          required
        />
      </div>
      <div>
        <label htmlFor="email">Email address</label>
        <input
          type="email"
          id="email"
          name="email"
          className="auth-input"
          autoComplete="email"
          required
        />
      </div>
      <div>
        <label htmlFor="new-password">Password</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            id="new-password"
            name="password"
            className="auth-input pr-11"
            autoComplete="new-password"
            minLength={8}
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
      <div>
        <label htmlFor="confirm-password">Confirm password</label>
        <div className="relative">
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirm-password"
            name="confirmPassword"
            className="auth-input pr-11"
            autoComplete="new-password"
            required
          />
          <button
            type="button"
            className="auth-password-toggle"
            aria-label={
              showConfirmPassword
                ? "Hide confirmation password"
                : "Show confirmation password"
            }
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
      </div>
      <label className="flex items-start gap-2 text-xs font-normal text-muted">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-accent"
          required
        />
        <span>I agree to the Terms of Service and Privacy Policy.</span>
      </label>
      <button
        type="submit"
        className="button-primary mt-1 w-full"
        disabled={loading}
      >
        {loading ? "Creating account..." : "Create account"}
      </button>
    </form>
  );
}
