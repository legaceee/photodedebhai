export default function Signin() {
  return (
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
  );
}
