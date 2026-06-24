import { cn } from "@/lib/utils/cn";

/**
 * Era2 wordmark: gradient "E" square, "era2", and ".ai" (hidden on mobile).
 *
 * @param className - Extra classes for the wrapper.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-era-accent to-era-accent-2 font-bold text-white">
        E
      </span>
      <span className="text-xl font-semibold text-era-fg">era2</span>
      <span className="hidden font-mono text-xs text-era-fg-mute md:inline">
        .ai
      </span>
    </div>
  );
}
