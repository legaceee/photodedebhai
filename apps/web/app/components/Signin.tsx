import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useUserStore } from "../store/useUserStore";
import { apiUrl } from "../lib/backend";
import { toast } from "sonner";

export default function Signin() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const fetchUser = useUserStore((state) => state.fetchUser);
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;

    setFormData((prev) => ({ ...prev, [id]: value }));
  }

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
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (response.ok) {
        toast.success("Signed in successfully!");
        await fetchUser();

        const params = new URLSearchParams(window.location.search);
        const redirect = params.get("redirect") || "/rooms";
        router.push(redirect);

        console.log("Login successful:", data);
      } else {
        toast.error(data.message || "Sign in failed");
      }
    } catch {
      toast.error("An error occurred during sign in");
      setLoading(false);
    } finally {
      setFormData({
        username: "",
        email: "",
        password: "",
      });
      setLoading(false);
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
          placeholder="Enter username"
          id="username"
          value={formData.username}
          onChange={handleChange}
          className="p-3 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600"
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">
          Secure Email
        </label>
        <input
          type="email"
          id="email"
          placeholder="Enter email address"
          value={formData.email}
          onChange={handleChange}
          className="p-3 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600"
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between items-center">
          <label htmlFor="password" className="text-xs font-bold text-slate-300 tracking-wider uppercase font-detective-title">
            Passkey / Password
          </label>
          <div className="text-xs text-noir-accent hover:text-noir-accent-hover font-semibold cursor-pointer transition-colors font-detective-title">
            FORGOT PASSKEY?
          </div>
        </div>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            id="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-3 pr-10 bg-noir-card text-white border border-noir-border rounded-xl focus:border-noir-accent focus:ring-1 focus:ring-noir-accent transition-all text-sm outline-none placeholder:text-slate-600"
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
      <button
        disabled={loading}
        className="p-3.5 mt-2 bg-noir-accent text-noir-dark hover:bg-noir-accent-hover font-bold font-detective-title rounded-xl transition-all cursor-pointer shadow-md shadow-noir-accent/15 tracking-wider active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center uppercase text-sm"
      >
        {loading ? (
          <div className="w-5 h-5 border-2 border-noir-dark border-t-transparent rounded-full animate-spin" />
        ) : (
          "Authorize Access"
        )}
      </button>
    </form>
  );
}

