"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { MOCK_MODELS } from "@/lib/mockData";

type ModelSelectProps = {
  value: string;
  onChange: (id: string) => void;
  variant: "pill" | "chip";
  direction?: "down" | "up";
  className?: string;
};

/**
 * Controlled model selector used in two places (top pill + composer chip). Both
 * share the parent's selected-model state, so changing one updates both.
 *
 * @param value - Selected model id.
 * @param onChange - Invoked with the chosen model id.
 * @param variant - "pill" (full label) or "chip" (compact composer style).
 * @param direction - Dropdown opens "down" (default) or "up".
 * @param className - Extra classes for the wrapper.
 */
export default function ModelSelect({
  value,
  onChange,
  variant,
  direction = "down",
  className,
}: ModelSelectProps) {
  const t = useTranslations("chat");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected =
    MOCK_MODELS.find((model) => model.id === value) ?? MOCK_MODELS[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]',
    );
    first?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const select = (id: string) => {
    onChange(id);
    close();
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
        break;
      case "ArrowUp":
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
        break;
      case "Home":
        event.preventDefault();
        items[0]?.focus();
        break;
      case "End":
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case "Tab":
        // Trap focus within the menu; Esc or a selection closes it.
        event.preventDefault();
        items[
          event.shiftKey
            ? (index - 1 + items.length) % items.length
            : (index + 1) % items.length
        ]?.focus();
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
    }
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {variant === "pill" ? (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t("model")}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-1.5 text-sm transition-colors hover:border-era-accent/40"
        >
          <span className="h-2 w-2 rounded-full bg-era-success" />
          <span className="hidden text-era-fg md:inline">
            {selected.provider}
          </span>
          <span className="text-era-accent">{selected.name}</span>
          <span className="hidden text-era-accent md:inline">
            · {selected.cost} {t("creditsUnit")}
          </span>
          <ChevronDown
            size={16}
            strokeWidth={1.5}
            className={cn(
              "text-era-fg-mute transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t("model")}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-era-line bg-era-bg-2 px-3 py-1 text-xs text-era-fg-mute transition-colors hover:text-era-fg"
        >
          {selected.name} · {selected.cost} {t("creditsUnit")}
          <ChevronDown
            size={14}
            strokeWidth={1.5}
            className={cn("transition-transform", open && "rotate-180")}
          />
        </button>
      )}

      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("model")}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            "era-menu-in absolute z-50 w-[240px] max-w-[calc(100vw-2rem)] rounded-sw border border-era-line bg-era-bg-2 p-2 shadow-era-pop",
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2",
            variant === "pill" ? "left-1/2 -translate-x-1/2" : "left-0",
          )}
        >
          {MOCK_MODELS.map((model) => {
            const active = model.id === value;
            return (
              <button
                key={model.id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => select(model.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-[10px] px-2.5 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-1 focus-visible:ring-era-accent",
                  active ? "bg-era-accent-soft" : "hover:bg-secondary",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "truncate font-medium",
                      active ? "text-era-accent" : "text-era-fg",
                    )}
                  >
                    {model.name}
                  </span>
                  <span className="truncate text-xs text-era-fg-mute">
                    {model.provider}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-era-fg-mute">
                  {model.cost} {t("creditsUnit")}
                </span>
                {active ? (
                  <Check
                    size={16}
                    strokeWidth={2}
                    className="shrink-0 text-era-accent"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
