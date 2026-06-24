import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type MenuItemProps = {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  destructive?: boolean;
  dense?: boolean;
  right?: React.ReactNode;
  onClick?: () => void;
};

/**
 * A single row in a dropdown / context menu.
 *
 * @param icon - Leading Lucide icon.
 * @param label - Row label.
 * @param active - Whether this row represents the current section.
 * @param destructive - Whether this is a destructive action (e.g. delete).
 * @param dense - Compact 36px row with an 18px icon (context menus).
 * @param right - Optional trailing element (checkmark, shortcut).
 * @param onClick - Click handler.
 */
export default function MenuItem({
  icon: Icon,
  label,
  active = false,
  destructive = false,
  dense = false,
  right,
  onClick,
}: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-[10px] text-sm font-medium outline-none transition-colors focus-visible:ring-1 focus-visible:ring-era-accent",
        dense ? "h-9 px-2.5" : "h-10 px-3",
        active
          ? "bg-era-accent-soft text-era-accent"
          : destructive
            ? "text-destructive hover:bg-era-danger-soft"
            : "text-era-fg-dim hover:bg-secondary hover:text-era-fg",
      )}
    >
      <Icon size={dense ? 18 : 20} strokeWidth={1.5} className="shrink-0" />
      <span className="flex-1 text-left">{label}</span>
      {right}
    </button>
  );
}
