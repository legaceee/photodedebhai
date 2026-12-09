"use client";

import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/auth") return null;

  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted sm:px-7">
        ? {new Date().getFullYear()} photoDedeBhai
      </div>
    </footer>
  );
}
