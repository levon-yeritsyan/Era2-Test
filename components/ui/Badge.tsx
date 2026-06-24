"use client";

import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { TaskStatus } from "@/types";
import { cn } from "@/lib/utils/cn";

type BadgeProps = {
  status: TaskStatus;
  icon?: LucideIcon;
};

const STATUS_STYLES: Record<TaskStatus, string> = {
  queued: "bg-era-bg-2 text-era-fg-mute border-era-line",
  processing: "bg-era-accent-soft text-era-accent-2 border-era-accent/35",
  done: "bg-era-success-soft text-era-success border-era-success/35",
  error: "bg-era-danger-soft text-destructive border-destructive/35",
  cancelled: "bg-era-bg-2 text-era-fg-low border-era-line",
};

/**
 * Displays a task status as a color-coded pill. Renders a leading dot by
 * default, or the provided icon when `icon` is passed.
 *
 * @param status - The task status to render.
 * @param icon - Optional Lucide icon shown instead of the default dot.
 */
export default function Badge({ status, icon: Icon }: BadgeProps) {
  const t = useTranslations("status");

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5",
        "font-mono text-sm font-medium",
        STATUS_STYLES[status],
      )}
    >
      {Icon ? (
        <Icon size={14} strokeWidth={2} />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full bg-current" />
      )}
      {t(status)}
    </span>
  );
}
