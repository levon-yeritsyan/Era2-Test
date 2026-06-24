import { cn } from "@/lib/utils/cn";

type AvatarProps = {
  initial?: string;
  size?: "sm" | "md";
  className?: string;
};

const SIZE_STYLES = {
  sm: "h-9 w-9 text-sm",
  md: "h-10 w-10 text-base",
} as const;

/**
 * Presentational gradient avatar showing a single initial.
 *
 * @param initial - Initial letter to display. Defaults to "A".
 * @param size - Avatar size: "sm" (36px) or "md" (40px). Defaults to "sm".
 * @param className - Extra classes.
 */
export default function Avatar({
  initial = "A",
  size = "sm",
  className,
}: AvatarProps) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8C4D99] to-[#4D3380] font-medium text-white",
        SIZE_STYLES[size],
        className,
      )}
    >
      {initial}
    </span>
  );
}
