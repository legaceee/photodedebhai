import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { apiUrl } from "../lib/backend";
import { toast } from "sonner";

export default function Signup() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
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
        toast.success("Signup successful! Please sign in.");
      } else {
        toast.error(data.message || "Signup failed");
      }
    } catch {
      toast.error("Something went wrong during signup");
    }
  }
  return (
    <form className="w-full flex flex-col gap-4 font-detective-body text-slate-200" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="username" className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">
          Investigator ID / Username
        </label>
        <input
          type="text"
          placeholder="Choose username"
          id="username"
          className="p-3 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600"
          onChange={handleChange}
          value={formData.username}
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">
          Secure Email Address
        </label>
        <input
          type="email"
          id="email"
          value={formData.email}
          placeholder="Enter email address"
          className="p-3 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600"
          onChange={handleChange}
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">
          Create Passkey
        </label>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder="Enter secure password"
            value={formData.password}
            className="w-full p-3 pr-10 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600"
            onChange={handleChange}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showPassword ? (
              <Eye className="w-5 h-5" />
            ) : (
              <EyeOff className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="confirmPassword" className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">
          Confirm Passkey
        </label>
        <div className="relative flex items-center">
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            placeholder="Re-enter password"
            className="w-full p-3 pr-10 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600"
            onChange={handleChange}
            value={formData.confirmPassword}
            required
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 text-slate-500 hover:text-slate-300 transition-colors"
          >
            {showConfirmPassword ? (
              <Eye className="w-5 h-5" />
            ) : (
              <EyeOff className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
      <div className="flex gap-3 items-start mt-1">
        <input 
          type="checkbox" 
          id="terms" 
          className="mt-1 accent-noir-accent cursor-pointer" 
          required 
        />
        <label htmlFor="terms" className="text-xs text-noir-muted leading-tight cursor-pointer select-none">
          I agree to the Terms of Investigation and Privacy Protocol.
        </label>
      </div>
      <button 
        type="submit"
        className="p-3.5 mt-2 bg-noir-accent text-noir-dark hover:bg-noir-accent-hover font-bold font-detective-title rounded-xl transition-all cursor-pointer shadow-md shadow-noir-accent/15 tracking-wider active:scale-[0.98] uppercase text-sm"
      >
        Enlist Investigator
      </button>
    </form>
  );
}

