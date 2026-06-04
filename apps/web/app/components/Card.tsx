"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
interface roomProp {
  roomTitle: string;
  code: string;
}

export default function Card({ roomTitle, code }: roomProp) {
  const router = useRouter();
  return (
    <div
      className="group relative flex flex-col justify-between bg-white border border-gray-100 rounded-3xl p-5 cursor-pointer shadow-sm hover:shadow-xl hover:border-blue-100 hover:-translate-y-1 transition-all duration-300"
      onClick={() => {
        router.replace(`/room/${code}`);
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex gap-4">
          <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 shadow-sm">
            <Image
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=200"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              alt="thumbnail"
              width={56}
              height={56}
            />
          </div>
          <div className="flex flex-col pt-1">
            <h3 className="text-lg font-bold text-gray-900 leading-tight">{roomTitle}</h3>
            <p className="mt-1 text-sm font-medium text-blue-600 font-mono tracking-wide">
              {code}
            </p>
          </div>
        </div>
        <div className="bg-gray-50 text-gray-400 p-2 rounded-full group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
          <span className="sr-only">Enter Room</span>
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
