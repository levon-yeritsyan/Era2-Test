"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";

type TitleRowProps = {
  onClearDone?: () => void;
};

/**
 * Queue heading: title + subtitle, with a "Clear done" action shown on desktop.
 *
 * @param onClearDone - Handler invoked when the clear button is clicked.
 */
export default function TitleRow({ onClearDone }: TitleRowProps) {
  const t = useTranslations("queue");

  return (
    <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
      <div className="flex flex-col gap-1">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-era-fg md:text-[40px] lg:text-[56px] lg:tracking-[-0.03em]">
          {t("title")}
        </h1>
        <p className="text-sm text-era-fg-mute">{t("subtitle")}</p>
      </div>
      <div className="hidden md:block">
        <Button variant="ghost" size="sm" icon={Trash2} onClick={onClearDone}>
          {t("clearDone")}
        </Button>
      </div>
    </div>
  );
}
