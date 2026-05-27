export default function Card({ roomTitle }) {
  return (
    <div className="w-full flex justify-between items-center bg-white borded rounded-2xl px-4 py-2">
      <div className="flex items-center gap-4">
        <img
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=200"
          className="w-12 h-12 rounded-lg object-cover"
        />
        <div>
          <h3>{roomTitle}</h3>
          <p>👥 24 members • 2 left</p>
        </div>
      </div>
      <span className="text-[#8f8f8f] text-lg">›</span>
    </div>
  );
}
