import { useState } from "react";

export default function Signup() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const response = await fetch("http://localhost:3002/api/v1/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      if (response.ok) {
        const data = await response.json();
        alert("signup successfull");
        console.log(data);
      }
    } catch {
      alert("something went wrong");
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
        <input
          type="password"
          id="password"
          placeholder="Enter yoyr password"
          value={formData.password}
          className="p-2 border border-gray-200 rounded-xl"
          onChange={handleChange}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="confirmPassword">Confirm Password</label>
        <input
          type="password"
          id="confirmPassword"
          placeholder="Confirm your password"
          className="p-2 border border-gray-200 rounded-xl"
          onChange={handleChange}
          value={formData.confirmPassword}
        />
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
