"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

/**
 * Pill-shaped search input with a leading Search icon.
 *
 * @param value - Current search query.
 * @param onChange - Handler invoked with the new query.
 * @param className - Extra classes for the wrapper (width, margins).
 */
export default function SearchBar({
  value,
  onChange,
  className,
}: SearchBarProps) {
  const t = useTranslations("nav");

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-2",
        className,
      )}
    >
      <Search
        size={16}
        strokeWidth={1.5}
        className="shrink-0 text-era-fg-mute"
      />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("searchPlaceholder")}
        aria-label={t("search")}
        className="min-w-0 flex-1 bg-transparent text-sm text-era-fg outline-none placeholder:text-era-fg-low"
      />
    </div>
  );
}
