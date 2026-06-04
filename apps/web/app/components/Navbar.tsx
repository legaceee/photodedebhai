"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useApp } from "../providers/AppProvider";

type NavbarProps = {
  room?: boolean;
};

export default function Navbar({ room = false }: NavbarProps) {
  const { user } = useApp();

  const initials = useMemo(() => {
    if (!user?.username) {
      return "";
    }
    const trimmed = user.username.trim();
    if (!trimmed) {
      return "";
    }
    const first = trimmed.at(0) ?? "";
    const last = trimmed.length > 1 ? trimmed.at(-1) ?? "" : "";
    return `${first}${last}`.toUpperCase();
  }, [user?.username]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/5 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/rooms" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-(--app-accent) text-lg font-semibold text-white">
            G
          </div>
          <div className="text-lg font-semibold text-(--app-ink)">
            GrabMyPics
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {room && (
            <Link
              href="/rooms"
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-(--app-ink) transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Rooms
            </Link>
          )}
          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-black/10 bg-white">
            {user?.profilePhotoUrl ? (
              <Image
                src={user.profilePhotoUrl}
                alt="profile"
                fill
                sizes="40px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-(--app-ink)">
                {initials || "?"}
              </div>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
