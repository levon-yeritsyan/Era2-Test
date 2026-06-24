"use client";

import { SendHorizontal, Paperclip } from "lucide-react";
import { useTranslations } from "next-intl";
import ModelSelect from "@/components/chat/ModelSelect";
import { cn } from "@/lib/utils/cn";

type InputCardProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  modelId: string;
  onModelChange: (id: string) => void;
  web: boolean;
  onToggleWeb: () => void;
  think: boolean;
  onToggleThink: () => void;
};

/**
 * Composer input card with a textarea and a bottom toolbar (attach, model,
 * web/think toggles, send). On mobile only the model chip and send button show.
 *
 * @param value - Current textarea value.
 * @param onChange - Handler invoked with the new value.
 * @param onSubmit - Handler invoked on send / Enter.
 * @param modelId - Selected model id.
 * @param onModelChange - Invoked with the chosen model id.
 * @param web - Whether the web-search toggle is active.
 * @param onToggleWeb - Toggles the web-search option.
 * @param think - Whether the reasoning toggle is active.
 * @param onToggleThink - Toggles the reasoning option.
 */
export default function InputCard({
  value,
  onChange,
  onSubmit,
  modelId,
  onModelChange,
  web,
  onToggleWeb,
  think,
  onToggleThink,
}: InputCardProps) {
  const t = useTranslations("chat");

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ignore Enter while an IME composition is active (CJK/autocomplete).
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onSubmit();
    }
  };

  const toggleClass = (active: boolean) =>
    cn(
      "hidden h-8 items-center rounded-full border px-3 text-sm transition-colors md:inline-flex",
      active
        ? "border-era-accent/50 bg-era-accent/10 text-era-accent"
        : "border-era-line text-era-fg-mute hover:text-era-fg",
    );

  return (
    <div className="flex flex-col gap-2.5 rounded-[0_22px_22px_22px] border border-era-line bg-era-bg-1 px-4 pb-3 pt-3.5">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t("placeholder")}
        aria-label={t("placeholder")}
        className="min-h-[64px] resize-none bg-transparent text-base leading-[150%] text-era-fg outline-none placeholder:text-era-fg-low"
      />
      <div className="mt-1 flex items-center gap-2 border-t border-form-border pt-3">
        <button
          type="button"
          aria-label={t("attach")}
          className="hidden h-8 w-8 items-center justify-center rounded-full text-era-fg-mute transition-colors hover:bg-era-bg-2 hover:text-era-fg md:inline-flex"
        >
          <Paperclip size={18} strokeWidth={1.5} />
        </button>
        <ModelSelect
          value={modelId}
          onChange={onModelChange}
          variant="chip"
          direction="up"
        />
        <button
          type="button"
          onClick={onToggleWeb}
          aria-pressed={web}
          className={toggleClass(web)}
        >
          {t("web")}
        </button>
        <button
          type="button"
          onClick={onToggleThink}
          aria-pressed={think}
          className={toggleClass(think)}
        >
          {t("think")}
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={value.trim().length === 0}
          aria-label={t("send")}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-era-accent to-era-accent-2 text-white shadow-[0_4px_12px_-2px_rgba(232,84,33,0.5)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <SendHorizontal size={16} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
