"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

type StatsBarProps = {
  queued: number;
  processing: number;
  done: number;
  error: number;
};

/**
 * Row of four task counters with colored status dots: queued, processing,
 * done, error. 2×2 grid on mobile, single row on desktop.
 *
 * @param queued - Number of queued tasks.
 * @param processing - Number of in-progress tasks.
 * @param done - Number of completed tasks.
 * @param error - Number of failed tasks.
 */
export default function StatsBar({
  queued,
  processing,
  done,
  error,
}: StatsBarProps) {
  const t = useTranslations("status");

  const stats = [
    { key: "queued", value: queued, dot: "bg-era-fg-mute" },
    { key: "processing", value: processing, dot: "bg-era-accent" },
    { key: "done", value: done, dot: "bg-era-success" },
    { key: "error", value: error, dot: "bg-destructive" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 md:flex md:gap-3">
      {stats.map((stat) => (
        <div
          key={stat.key}
          className="flex flex-col gap-1.5 rounded-task border border-era-line bg-era-bg-1 p-3.5 md:flex-1"
        >
          <span className="flex items-center gap-2 text-sm text-era-fg-mute">
            <span className={cn("h-1.5 w-1.5 rounded-full", stat.dot)} />
            {t(stat.key)}
          </span>
          <span className="text-[24px] font-semibold leading-[120%] tracking-[-0.015em] text-era-fg">
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}
