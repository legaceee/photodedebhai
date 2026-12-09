import Link from "next/link";
import { ArrowUpRight, Images } from "lucide-react";

export default function Card({
  roomTitle,
  code,
  isHost,
}: {
  roomTitle: string;
  code: string;
  isHost: boolean;
}) {
  return (
    <Link
      href={`/room/${encodeURIComponent(code)}`}
      className="group grid min-w-0 gap-4 rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent"
    >
      <div className="flex items-center justify-between text-muted">
        <Images className="size-5 text-accent" aria-hidden="true" />
        <ArrowUpRight
          className="size-4 group-hover:text-accent"
          aria-hidden="true"
        />
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-editorial text-2xl leading-tight tracking-tight">
          {roomTitle}
        </h3>
        <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          <span className="font-mono">{code}</span>
          <span>{isHost ? "Hosting" : "Joined"}</span>
        </p>
      </div>
    </Link>
  );
}
