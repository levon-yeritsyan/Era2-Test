"use client";

import { useTranslations } from "next-intl";
import ScrollFade from "@/components/ui/ScrollFade";
import { cn } from "@/lib/utils/cn";

type TaskFilter =
  | "all"
  | "queued"
  | "processing"
  | "done"
  | "error"
  | "cancelled";

type ToolbarProps = {
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
};

const FILTER_KEYS: TaskFilter[] = [
  "all",
  "queued",
  "processing",
  "done",
  "error",
  "cancelled",
];

/**
 * Filter pill row above the task list.
 *
 * @param activeFilter - The currently selected filter.
 * @param onFilterChange - Handler invoked with the new filter on click.
 */
export default function Toolbar({ activeFilter, onFilterChange }: ToolbarProps) {
  const t = useTranslations("filters");

  return (
    <ScrollFade className="flex gap-2 md:gap-3" fadeClassName="md:hidden">
      {FILTER_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onFilterChange(key)}
          className={cn(
            "flex h-[34px] shrink-0 items-center rounded-full px-3.5 text-sm transition-colors",
            activeFilter === key
              ? "bg-era-accent text-white"
              : "bg-secondary text-era-fg-mute hover:text-era-fg",
          )}
        >
          {t(key)}
        </button>
      ))}
    </ScrollFade>
  );
}

export type { TaskFilter };
