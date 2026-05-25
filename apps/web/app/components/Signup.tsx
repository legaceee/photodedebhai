export default function Signup() {
  return (
    <form className="w-full flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label>Username</label>
        <input
          type="text"
          placeholder="Enter your username"
          className="p-2 border border-gray-200 rounded-xl"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label>Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          className="p-2 border border-gray-200 rounded-xl"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label>password</label>
        <input
          type="password"
          placeholder="Enter yoyr password"
          className="p-2 border border-gray-200 rounded-xl"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label>Confirm Password</label>
        <input
          type="password"
          placeholder="Confirm your password"
          className="p-2 border border-gray-200 rounded-xl"
        />
      </div>
      <button className="p-4 text-white bg-blue-400 rounded-xl">Signup</button>
    </form>
  );
}
