import { useState } from "react";

export default function Signin() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  function handleChange(e: any) {
    const { id, value } = e.target;

    setFormData((prev) => ({ ...prev, [id]: value }));
  }

  function handleSubmit(e: any) {
    e.preventDefault();
    console.log(formData);
  }
  return (
    <form className="w-full flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1">
        <label htmlFor="username">Username</label>
        <input
          type="text"
          placeholder="Enter yout username"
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
          placeholder="Enter yout email"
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
        <input
          type="password"
          placeholder="Enter your password"
          id="password"
          value={formData.password}
          onChange={handleChange}
          className="p-2 bg-white text-black/50 border border-gray-200 rounded-xl"
        />
      </div>
      <button className="p-4 bg-blue-500 border rounded-xl text-white">
        Sign in
      </button>
    </form>
  );
}
