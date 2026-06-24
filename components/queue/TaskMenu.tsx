"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  MoreHorizontal,
  Info,
  ClipboardCopy,
  Download,
  Share2,
  RotateCcw,
  Copy,
  ArrowUp,
  X,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import MenuItem from "@/components/layout/MenuItem";
import { useToast } from "@/components/providers/ToastProvider";
import { cn } from "@/lib/utils/cn";
import type { Task, TaskAction, TaskStatus } from "@/types";

type TaskMenuProps = {
  task: Task;
  onTaskAction: (action: TaskAction, id: string) => void;
};

type MenuEntry =
  | { type: "divider" }
  | {
      type: "item";
      key: string;
      icon: LucideIcon;
      label: string;
      destructive?: boolean;
    };

/**
 * Adaptive «⋯» context menu for a queue task. Items depend on task status.
 * Desktop popover (flips up when low on space) / mobile bottom-sheet, fully
 * keyboard accessible.
 *
 * @param task - The task this menu acts on.
 * @param onTaskAction - Dispatcher for queue-mutating actions.
 */
export default function TaskMenu({ task, onTaskAction }: TaskMenuProps) {
  const t = useTranslations("queue");
  const tToast = useTranslations("queue.toast");
  const { showToast } = useToast();

  const [open, setOpen] = useState(false);
  const [direction, setDirection] = useState<"down" | "up">("down");
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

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

  // Lock page scroll while the bottom-sheet is open on mobile.
  useEffect(() => {
    if (!open) return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const toggle = () => {
    if (!open) {
      const rect = triggerRef.current?.getBoundingClientRect();
      const spaceBelow = window.innerHeight - (rect?.bottom ?? 0);
      setDirection(spaceBelow < 320 ? "up" : "down");
    }
    setOpen((value) => !value);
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

  const runEntry = (key: string) => {
    switch (key) {
      case "details":
      case "download":
      case "share":
        close();
        showToast({ message: tToast("soon") });
        break;
      case "copyPrompt":
        close();
        showToast({ message: tToast("promptCopied") });
        try {
          void navigator.clipboard?.writeText(task.title)?.catch(() => {});
        } catch {
          // Clipboard may be unavailable; the toast already confirms the action.
        }
        break;
      case "retry":
      case "duplicate":
      case "promote":
      case "cancel":
      case "delete":
        close();
        onTaskAction(key as TaskAction, task.id);
        break;
    }
  };

  const entries = getEntries(task.status, t);

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("menuTrigger")}
        onClick={toggle}
        className={cn(
          "flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-form-border transition-colors",
          open
            ? "bg-era-bg-3 text-era-fg"
            : "bg-secondary text-era-fg-mute hover:text-era-fg",
        )}
      >
        <MoreHorizontal size={18} strokeWidth={1.5} />
      </button>

      {open ? (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div
            ref={menuRef}
            role="menu"
            aria-label={t("menuTrigger")}
            onKeyDown={handleMenuKeyDown}
            className={cn(
              "era-menu-in z-50 rounded-task border border-era-line bg-era-bg-2 p-2 shadow-era-pop",
              "fixed inset-x-4 bottom-4",
              "md:absolute md:inset-x-auto md:bottom-auto md:right-0 md:w-[220px]",
              direction === "up"
                ? "md:top-auto md:bottom-full md:mb-1.5"
                : "md:top-full md:mt-1.5",
            )}
          >
            {entries.map((entry, index) =>
              entry.type === "divider" ? (
                <div
                  key={`divider-${index}`}
                  className="my-1 h-px bg-era-line"
                />
              ) : (
                <MenuItem
                  key={entry.key}
                  dense
                  icon={entry.icon}
                  label={entry.label}
                  destructive={entry.destructive}
                  onClick={() => runEntry(entry.key)}
                />
              ),
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

/**
 * Builds the ordered menu entries for a given task status. Pure data — the
 * action for each entry is resolved by key in the component's click handler.
 */
function getEntries(
  status: TaskStatus,
  t: (key: string) => string,
): MenuEntry[] {
  const details: MenuEntry = {
    type: "item",
    key: "details",
    icon: Info,
    label: t("details"),
  };
  const copyPrompt: MenuEntry = {
    type: "item",
    key: "copyPrompt",
    icon: ClipboardCopy,
    label: t("copyPrompt"),
  };
  const download: MenuEntry = {
    type: "item",
    key: "download",
    icon: Download,
    label: t("download"),
  };
  const share: MenuEntry = {
    type: "item",
    key: "share",
    icon: Share2,
    label: t("share"),
  };
  const retry: MenuEntry = {
    type: "item",
    key: "retry",
    icon: RotateCcw,
    label: t("retry"),
  };
  const duplicate: MenuEntry = {
    type: "item",
    key: "duplicate",
    icon: Copy,
    label: t("duplicate"),
  };
  const promote: MenuEntry = {
    type: "item",
    key: "promote",
    icon: ArrowUp,
    label: t("promote"),
  };
  const cancel: MenuEntry = {
    type: "item",
    key: "cancel",
    icon: X,
    label: t("cancel"),
  };
  const divider: MenuEntry = { type: "divider" };
  const remove: MenuEntry = {
    type: "item",
    key: "delete",
    icon: Trash2,
    label: t("delete"),
    destructive: true,
  };

  switch (status) {
    case "processing":
      return [details, copyPrompt, cancel, divider, remove];
    case "queued":
      return [details, copyPrompt, promote, cancel, divider, remove];
    case "done":
      return [
        details,
        download,
        share,
        retry,
        duplicate,
        copyPrompt,
        divider,
        remove,
      ];
    case "error":
      return [details, retry, copyPrompt, divider, remove];
    case "cancelled":
      return [details, retry, duplicate, copyPrompt, divider, remove];
  }
}
