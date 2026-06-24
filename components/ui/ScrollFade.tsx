"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

type ScrollFadeProps = {
  children: React.ReactNode;
  className?: string;
  fadeClassName?: string;
};

/**
 * Horizontally scrollable row with a hidden scrollbar and directional edge
 * fades. Each fade is shown only while the row can still scroll that way — the
 * left fade once scrolled off the start, the right fade while more content
 * remains — so the shadow always points toward scrollable content.
 *
 * @param children - The scrollable content (e.g. a flex row of chips/tabs).
 * @param className - Extra classes for the scroll row (layout, gaps).
 * @param fadeClassName - Extra classes for both fade overlays (e.g. "md:hidden").
 */
export default function ScrollFade({
  children,
  className,
  fadeClassName,
}: ScrollFadeProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Recompute which directions remain scrollable. Runs from the
    // ResizeObserver (which also fires once on observe) and on scroll, so no
    // state is set synchronously during the effect.
    const update = () => {
      setCanLeft(el.scrollLeft > 1);
      setCanRight(Math.ceil(el.scrollLeft + el.clientWidth) < el.scrollWidth);
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        className={cn("no-scrollbar overflow-x-auto", className)}
      >
        {children}
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-era-bg to-transparent transition-opacity",
          canLeft ? "opacity-100" : "opacity-0",
          fadeClassName,
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-era-bg to-transparent transition-opacity",
          canRight ? "opacity-100" : "opacity-0",
          fadeClassName,
        )}
      />
    </div>
  );
}
