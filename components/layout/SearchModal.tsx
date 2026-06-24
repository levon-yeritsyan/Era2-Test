"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Contrast,
  Play,
  MessageSquare,
  Music,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { MOCK_TASKS } from "@/lib/mockData";
import type { TaskType } from "@/types";

type SearchModalProps = {
  open: boolean;
  onClose: () => void;
};

const TYPE_ICONS: Record<TaskType, LucideIcon> = {
  image: Contrast,
  video: Play,
  text: MessageSquare,
  audio: Music,
};

/**
 * Full-screen mobile search overlay. Typing filters the task list by title and
 * model; matching task cards appear below the input. Closes on Esc, the close
 * button, or selecting a result (which opens the queue).
 *
 * @param open - Whether the overlay is shown.
 * @param onClose - Invoked to close the overlay.
 */
export default function SearchModal({ open, onClose }: SearchModalProps) {
  const t = useTranslations("nav");
  const tStatus = useTranslations("status");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  // While open: lock scroll, focus the input, trap Tab within the dialog, and
  // close on Esc. On close, restore scroll and return focus to the opener.
  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
      setQuery("");
      openerRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const normalized = query.trim().toLowerCase();
  const results = normalized
    ? MOCK_TASKS.filter((task) =>
        `${task.title} ${task.model}`.toLowerCase().includes(normalized),
      )
    : MOCK_TASKS;

  const openTask = () => {
    onClose();
    router.push("/queue");
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("search")}
      className="fixed inset-0 z-[70] flex flex-col bg-era-bg"
    >
      <div className="flex items-center gap-2 border-b border-form-border px-4 py-3">
        <Search
          size={18}
          strokeWidth={1.5}
          className="shrink-0 text-era-fg-mute"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchPlaceholder")}
          className="min-w-0 flex-1 bg-transparent text-base text-era-fg outline-none placeholder:text-era-fg-low"
        />
        <button
          type="button"
          aria-label={t("close")}
          onClick={onClose}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-era-fg-mute transition-colors hover:bg-era-bg-2 hover:text-era-fg"
        >
          <X size={20} strokeWidth={1.5} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {results.length > 0 ? (
          results.map((task) => {
            const Icon = TYPE_ICONS[task.type];
            return (
              <button
                key={task.id}
                type="button"
                onClick={openTask}
                className="flex w-full items-center gap-3 rounded-[10px] px-3 py-3 text-left transition-colors hover:bg-secondary"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-era-accent-soft to-era-bg-2 text-era-accent-hi">
                  <Icon size={20} strokeWidth={1.5} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm font-medium text-era-fg">
                    {task.title}
                  </span>
                  <span className="truncate text-xs text-era-fg-mute">
                    {task.model} · {task.meta}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-era-fg-mute">
                  {tStatus(task.status)}
                </span>
              </button>
            );
          })
        ) : (
          <p className="px-3 py-6 text-center text-sm text-era-fg-mute">
            {t("noResults")}
          </p>
        )}
      </div>
    </div>
  );
}
