"use client";

import { useEffect, useRef } from "react";

export default function RevealOnScroll({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const section = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = section.current;
    if (
      !node ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        node.setAttribute("data-revealed", "");
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={section} className={className}>
      {children}
    </div>
  );
}
