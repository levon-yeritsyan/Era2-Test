"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  LoaderCircle,
  ChevronDown,
  ArrowRight,
  Contrast,
  Play,
  MessageSquare,
  Music,
  type LucideIcon,
} from "lucide-react";
import TaskProgress from "@/components/queue/TaskProgress";
import { cn } from "@/lib/utils/cn";
import type { Task, TaskType } from "@/types";

const TYPE_ICONS: Record<TaskType, LucideIcon> = {
  image: Contrast,
  video: Play,
  text: MessageSquare,
  audio: Music,
};

const SHADOW = "shadow-era-pop";

type StatusBarProps = {
  tasks: Task[];
};

/** Gradient preview tile with a content-type icon. */
function Thumb({ type, large }: { type: TaskType; large?: boolean }) {
  const Icon = TYPE_ICONS[type];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-era-accent-soft to-era-bg-2 text-era-accent-hi",
        large ? "h-10 w-10" : "h-7 w-7",
      )}
    >
      <Icon size={large ? 22 : 16} strokeWidth={1.5} />
    </span>
  );
}

/**
 * Generation status indicator fed by the queue tasks.
 *
 * - Mobile: a docked, full-width bar in flow above the composer; tapping it
 *   opens a dropdown UPWARD (into the chat area) with the generation list.
 * - Desktop: a floating, collapsible popover bottom-right with three states —
 *   collapsed pill, single card (1 active), multiple card (2+).
 *
 * Hidden when there are no active generations.
 *
 * @param tasks - Tasks to derive active generations from.
 */
export default function StatusBar({ tasks }: StatusBarProps) {
  const t = useTranslations("chat");
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);

  const generations = tasks.filter(
    (task) => task.status === "processing" || task.status === "queued",
  );
  const processing = generations.filter((g) => g.status === "processing");
  const percent = processing.length
    ? Math.round(
        processing.reduce((sum, g) => sum + (g.progress ?? 0), 0) /
          processing.length,
      )
    : 0;

  useEffect(() => {
    if (!expanded && !mobileExpanded) return;
    const onPointerDown = (event: MouseEvent) => {
      const node = event.target as Node;
      if (
        !containerRef.current?.contains(node) &&
        !mobileRef.current?.contains(node)
      ) {
        setExpanded(false);
        setMobileExpanded(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExpanded(false);
        setMobileExpanded(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded, mobileExpanded]);

  if (generations.length === 0) return null;

  const openQueue = () => router.push("/queue");
  const single = generations.length === 1;
  const first = generations[0];
  const firstProcessing = first.status === "processing";
  const summary = t("statusSummary", { count: generations.length, percent });

  const rows = (
    <div className="flex flex-col gap-1.5">
      {generations.map((generation) => {
        const isProcessing = generation.status === "processing";
        return (
          <button
            key={generation.id}
            type="button"
            onClick={openQueue}
            className="-mx-1.5 flex items-center gap-2.5 rounded-[10px] px-1.5 py-1 text-left transition-colors hover:bg-era-bg-3"
          >
            <Thumb type={generation.type} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate text-sm text-era-fg">
                {generation.title}
              </span>
              {isProcessing ? (
                <TaskProgress value={generation.progress ?? 0} />
              ) : null}
            </div>
            <span
              className={cn(
                "shrink-0 font-mono text-xs",
                isProcessing ? "text-era-accent-2" : "text-era-fg-mute",
              )}
            >
              {isProcessing ? `${generation.progress ?? 0}%` : t("queued")}
            </span>
          </button>
        );
      })}
    </div>
  );

  const queueButton = (
    <button
      type="button"
      onClick={openQueue}
      className="flex items-center justify-center gap-1.5 border-t border-form-border pt-3 text-sm font-medium text-era-accent"
    >
      {t("openQueue")} <ArrowRight size={16} strokeWidth={1.5} />
    </button>
  );

  return (
    <>
      {/* Mobile: docked bar that expands upward into the full card */}
      <div ref={mobileRef} className="relative mx-4 mb-2 md:hidden">
        {mobileExpanded ? (
          <div
            className={cn(
              "era-menu-in absolute inset-x-0 bottom-0 flex flex-col gap-3 rounded-[14px] border border-era-accent/35 bg-era-bg-2 p-4",
              SHADOW,
            )}
          >
            <button
              type="button"
              aria-label={t("toggleStatus")}
              onClick={() => setMobileExpanded(false)}
              className="flex items-center gap-2.5 text-left"
            >
              <LoaderCircle
                size={18}
                strokeWidth={1.5}
                className="shrink-0 animate-spin text-era-accent"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium text-era-fg">
                  {t("statusTitle")}
                </span>
                <span className="text-xs text-era-fg-mute">{summary}</span>
              </span>
              <ChevronDown
                size={18}
                strokeWidth={1.5}
                className="shrink-0 text-era-fg-mute"
              />
            </button>
            {rows}
            {queueButton}
          </div>
        ) : null}
        <button
          type="button"
          aria-expanded={mobileExpanded}
          aria-label={t("statusTitle")}
          onClick={() => setMobileExpanded((value) => !value)}
          className={cn(
            "block w-full rounded-[14px] border border-era-accent/35 bg-era-bg-2 p-3 text-left",
            mobileExpanded && "invisible",
          )}
        >
          <div className="flex items-center gap-2.5">
            <LoaderCircle
              size={18}
              strokeWidth={1.5}
              className="shrink-0 animate-spin text-era-accent"
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-medium text-era-fg">
                {t(`generating.${first.type}`)}
              </span>
              <span className="truncate text-xs text-era-fg-mute">
                {first.model}
                {firstProcessing
                  ? ` · ${first.progress ?? 0}%`
                  : ` · ${t("queued")}`}
              </span>
            </div>
            <ArrowRight
              size={18}
              strokeWidth={1.5}
              className="shrink-0 text-era-accent"
            />
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            <Thumb type={first.type} large />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="truncate text-sm text-era-fg">{first.title}</span>
              {firstProcessing ? (
                <TaskProgress value={first.progress ?? 0} />
              ) : (
                <span className="text-xs text-era-fg-mute">{t("queued")}</span>
              )}
            </div>
          </div>
        </button>
      </div>

      {/* Desktop: floating popover with three states */}
      <div
        ref={containerRef}
        className="hidden md:fixed md:bottom-6 md:right-6 md:z-30 md:block"
      >
        {!expanded ? (
          <button
            type="button"
            aria-expanded={false}
            aria-label={t("statusTitle")}
            onClick={() => setExpanded(true)}
            className={cn(
              "era-menu-in inline-flex items-center gap-2 rounded-full border border-era-accent/40 bg-era-bg-2 px-4 py-2",
              SHADOW,
            )}
          >
            <LoaderCircle
              size={16}
              strokeWidth={1.5}
              className="animate-spin text-era-accent"
            />
            <span className="text-sm font-medium text-era-fg">
              {t("statusGenerations", { count: generations.length })}
            </span>
            <span className="font-mono text-sm font-medium text-era-accent-2">
              · {percent}%
            </span>
          </button>
        ) : single ? (
          <div
            className={cn(
              "era-menu-in w-[300px] rounded-[18px] border border-era-accent/35 bg-era-bg-2 p-3",
              SHADOW,
            )}
          >
            <div className="flex items-center gap-2.5">
              <LoaderCircle
                size={18}
                strokeWidth={1.5}
                className="shrink-0 animate-spin text-era-accent"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium text-era-fg">
                  {t(`generating.${first.type}`)}
                </span>
                <span className="truncate text-xs text-era-fg-mute">
                  {first.model}
                  {firstProcessing
                    ? ` · ${first.progress ?? 0}%`
                    : ` · ${t("queued")}`}
                </span>
              </div>
              <button
                type="button"
                aria-label={t("openQueue")}
                onClick={openQueue}
                className="shrink-0 text-era-accent transition-colors hover:text-era-accent-2"
              >
                <ArrowRight size={18} strokeWidth={1.5} />
              </button>
            </div>
            <div className="mt-3 flex items-center gap-2.5">
              <Thumb type={first.type} large />
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate text-sm text-era-fg">
                  {first.title}
                </span>
                {firstProcessing ? (
                  <TaskProgress value={first.progress ?? 0} />
                ) : (
                  <span className="text-xs text-era-fg-mute">{t("queued")}</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              "era-menu-in flex w-[332px] flex-col gap-3 rounded-[18px] border border-era-accent/35 bg-era-bg-2 p-4",
              SHADOW,
            )}
          >
            <button
              type="button"
              aria-label={t("toggleStatus")}
              onClick={() => setExpanded(false)}
              className="flex items-center gap-2.5 text-left"
            >
              <LoaderCircle
                size={18}
                strokeWidth={1.5}
                className="shrink-0 animate-spin text-era-accent"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium text-era-fg">
                  {t("statusTitle")}
                </span>
                <span className="text-xs text-era-fg-mute">{summary}</span>
              </span>
              <ChevronDown
                size={18}
                strokeWidth={1.5}
                className="shrink-0 text-era-fg-mute"
              />
            </button>
            {rows}
            {queueButton}
          </div>
        )}
      </div>
    </>
  );
}
