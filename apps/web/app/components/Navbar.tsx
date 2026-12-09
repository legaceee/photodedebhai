"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Aperture, LogOut, Settings } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useUserStore } from "../store/useUserStore";
import { apiUrl } from "../lib/backend";

export default function Navbar() {
  const { user, setUser } = useUserStore();
  const router = useRouter();
  const path = usePathname();
  const menu = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!open) return;
    function closeOnOutsideClick(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (path === "/" || path === "/auth") return null;

  async function signOut() {
    setSigningOut(true);
    try {
      const response = await fetch(apiUrl("/auth/signout"), {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Sign out failed.");
      setUser(null);
      setOpen(false);
      router.push("/");
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface">
      <nav
        className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-3 px-4 sm:px-7"
        aria-label="Main navigation"
      >
        <Link
          href={user ? "/rooms" : "/"}
          className="flex min-w-0 items-center gap-2 font-semibold tracking-tight"
        >
          <Aperture
            className="size-5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <span className="truncate">photoDedeBhai</span>
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          {user ? (
            <>
              <Link
                href="/rooms"
                aria-current={path === "/rooms" ? "page" : undefined}
                className="text-sm font-medium text-muted hover:text-ink aria-[current=page]:text-accent"
              >
                Rooms
              </Link>
              <div className="relative" ref={menu}>
                <button
                  type="button"
                  ref={toggle}
                  onClick={() => setOpen(!open)}
                  aria-expanded={open}
                  aria-controls="account-menu"
                  aria-label="Account options"
                  className="relative grid size-9 cursor-pointer place-items-center overflow-hidden rounded-full border border-line bg-subtle text-xs font-semibold text-accent"
                >
                  {user.profilePhotUrl ? (
                    <Image
                      src={user.profilePhotUrl}
                      alt=""
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  ) : (
                    user.username.slice(0, 2).toUpperCase()
                  )}
                </button>
                {open && (
                  <div
                    id="account-menu"
                    className="absolute right-0 mt-2 w-48 rounded-md border border-line bg-surface p-1.5 shadow-md"
                  >
                    <p className="truncate px-2 py-2 text-sm font-medium">
                      {user.username}
                    </p>
                    <Link
                      href="/settings"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2 rounded px-2 py-2 text-sm hover:bg-paper"
                    >
                      <Settings className="size-4" aria-hidden="true" />{" "}
                      Settings
                    </Link>
                    <button
                      type="button"
                      onClick={signOut}
                      disabled={signingOut}
                      className="flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm hover:bg-paper disabled:opacity-55"
                    >
                      <LogOut className="size-4" aria-hidden="true" /> Sign out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link href="/?tab=login" className="button-secondary">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
