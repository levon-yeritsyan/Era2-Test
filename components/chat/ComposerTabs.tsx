"use client";

import { Type, Image, Video, AudioLines, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import ScrollFade from "@/components/ui/ScrollFade";
import { cn } from "@/lib/utils/cn";
import type { ComposerTab } from "@/types";

type ComposerTabsProps = {
  active: ComposerTab;
  onChange: (tab: ComposerTab) => void;
};

const TABS: { key: ComposerTab; icon: LucideIcon }[] = [
  { key: "text", icon: Type },
  { key: "image", icon: Image },
  { key: "video", icon: Video },
  { key: "audio", icon: AudioLines },
];

/**
 * Content-type tabs that visually dock into the input card below. The image tab
 * shows a shortened label on mobile.
 *
 * @param active - The currently active tab.
 * @param onChange - Handler invoked with the selected tab.
 */
export default function ComposerTabs({ active, onChange }: ComposerTabsProps) {
  const t = useTranslations("chat");

  return (
    <ScrollFade className="flex items-end gap-1" fadeClassName="md:hidden">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            aria-pressed={isActive}
            className={cn(
              "flex h-10 shrink-0 items-center gap-1.5 rounded-t-thumb border border-b-0 px-4 text-sm transition-colors",
              isActive
                ? "border-era-accent/40 bg-era-bg-1 font-medium text-era-accent"
                : "border-transparent text-era-fg-mute hover:text-era-fg",
            )}
          >
            <Icon size={16} strokeWidth={1.5} />
            {tab.key === "image" ? (
              <>
                <span className="md:hidden">{t("imageShort")}</span>
                <span className="hidden md:inline">{t("image")}</span>
              </>
            ) : (
              t(tab.key)
            )}
          </button>
        );
      })}
    </ScrollFade>
  );
}
