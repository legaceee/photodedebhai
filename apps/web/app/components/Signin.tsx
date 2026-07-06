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
    <form className="w-full flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1">
        <label htmlFor="username">Username</label>
        <input
          type="text"
          placeholder="Enter your username"
          id="username"
          value={formData.username}
          onChange={handleChange}
          className="p-2 bg-white text-black/50 border border-gray-200 rounded-xl"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password">Email</label>
        <input
          type="email"
          id="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          className="p-2 bg-white text-black/50 border border-gray-200 rounded-xl"
        />
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex justify-between">
          <label htmlFor="password">Password</label>
          <div className="text-blue-300">Forgot password?</div>
        </div>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            id="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-2 pr-10 bg-white text-black border border-gray-200 rounded-xl"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors"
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
        className="p-4 bg-blue-500 border rounded-xl text-white hover:shadow-2xl transition-all duration-100 ease-in-out"
      >
        {loading ? "loading..." : "sign in"}
      </button>
    </form>
  );
}
