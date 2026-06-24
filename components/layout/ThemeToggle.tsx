"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

/**
 * Round button toggling between the dark and light theme via next-themes.
 * The icon is swapped purely with CSS (`dark:` variant) to avoid a hydration
 * mismatch and an extra render on mount.
 *
 * @param className - Extra classes for the button.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label={t("toggleTheme")}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border border-era-line bg-era-bg-1 text-era-fg-mute transition-colors hover:text-era-fg",
        className,
      )}
    >
      <Moon size={18} strokeWidth={1.5} className="hidden dark:block" />
      <Sun size={18} strokeWidth={1.5} className="block dark:hidden" />
    </button>
  );
}
