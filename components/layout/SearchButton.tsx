"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import SearchModal from "@/components/layout/SearchModal";
import { cn } from "@/lib/utils/cn";

/**
 * Mobile search affordance: a round icon button that opens a full-screen
 * search overlay.
 *
 * @param className - Extra classes for the button.
 */
export default function SearchButton({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={t("search")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full border border-era-line bg-era-bg-1 text-era-fg-mute transition-colors hover:text-era-fg",
          className,
        )}
      >
        <Search size={18} strokeWidth={1.5} />
      </button>
      <SearchModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
