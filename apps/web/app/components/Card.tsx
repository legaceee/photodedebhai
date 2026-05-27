import Image from "next/image";

export default function Card({ roomTitle }) {
  return (
    <div className="w-full flex justify-between items-center bg-white borded rounded-2xl px-4 py-2">
      <div className="flex items-center gap-4">
        <Image
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=200"
          className=" rounded-lg object-cover"
          alt="thumbnail"
          width={42}
          height={62}
        />
        <div>
          <h3 className="text-[14px] font-medium text-[#222]">{roomTitle}</h3>
          <p className="mt-[2px] text-[12px]">👥 24 members • 2 left</p>
        </div>
      </div>
      <span className="text-[#8f8f8f] text-lg">›</span>
    </div>
  );
}
