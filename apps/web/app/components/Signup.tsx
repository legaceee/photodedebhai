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
    <form className="w-full flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1">
        <label htmlFor="username">Username</label>
        <input
          type="text"
          placeholder="Enter your username"
          id="username"
          className="p-2 border border-gray-200 rounded-xl"
          onChange={handleChange}
          value={formData.username}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          value={formData.email}
          placeholder="Enter your email"
          className="p-2 border border-gray-200 rounded-xl"
          onChange={handleChange}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password">password</label>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            placeholder="Enter your password"
            value={formData.password}
            className="w-full p-2 pr-10 border border-gray-200 rounded-xl"
            onChange={handleChange}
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
      <div className="flex flex-col gap-1">
        <label htmlFor="confirmPassword">Confirm Password</label>
        <div className="relative flex items-center">
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            placeholder="Confirm your password"
            className="w-full p-2 pr-10 border border-gray-200 rounded-xl"
            onChange={handleChange}
            value={formData.confirmPassword}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-3 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showConfirmPassword ? (
              <Eye className="w-5 h-5" />
            ) : (
              <EyeOff className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
      <div className="flex gap-4">
        <input type="checkbox" />
        <span className="flex-1">
          I agree to terms of services and Privacy Policy
        </span>
      </div>
      <button className="p-4 text-white bg-blue-400 rounded-xl" type="submit">
        Create Account
      </button>
    </form>
  );
}
