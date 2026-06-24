import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type ButtonProps = {
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
  icon?: LucideIcon;
  iconPosition?: "left" | "right";
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

const VARIANT_STYLES = {
  primary: "bg-primary text-white hover:bg-primary/90",
  ghost:
    "bg-transparent text-era-fg-dim border border-era-line hover:bg-era-bg-2 hover:text-era-fg",
} as const;

const SIZE_STYLES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
} as const;

const ICON_SIZE = {
  sm: 16,
  md: 18,
} as const;

/**
 * Reusable button with primary and ghost variants and an optional icon.
 *
 * @param variant - Visual style. Defaults to "primary".
 * @param size - Padding/text size. Defaults to "md".
 * @param icon - Optional Lucide icon component rendered alongside the label.
 * @param iconPosition - Whether the icon sits before or after the label. Defaults to "left".
 * @param children - Button content.
 * @param onClick - Click handler.
 * @param disabled - Whether the button is disabled.
 * @param className - Extra classes appended to the base styles.
 */
export default function Button({
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "left",
  children,
  onClick,
  disabled = false,
  className,
}: ButtonProps) {
  const iconNode = Icon ? (
    <Icon size={ICON_SIZE[size]} strokeWidth={1.5} />
  ) : null;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-2 rounded-full font-medium transition-colors",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        disabled && "cursor-not-allowed opacity-40",
        className,
      )}
    >
      {iconPosition === "left" ? iconNode : null}
      {children}
      {iconPosition === "right" ? iconNode : null}
    </button>
  );
}
