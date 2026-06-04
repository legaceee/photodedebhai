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
      className="group flex w-full items-center justify-between rounded-[22px] border border-black/5 bg-white/80 px-4 py-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
      onClick={() => {
        router.replace(`/room/${code}`);
      }}
    >
      <div className="flex items-center gap-4">
        <Image
          src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=200"
          className="rounded-xl object-cover"
          alt="thumbnail"
          width={42}
          height={62}
        />
        <div>
          <h3 className="text-sm font-semibold text-(--app-ink)">
            {roomTitle}
          </h3>
          <p className="mt-1 text-xs text-(--app-muted)">
            Room code {code}
          </p>
        </div>
      </div>
      <span className="text-xl text-(--app-muted) transition group-hover:translate-x-1">
        ›
      </span>
    </div>
  );
}
