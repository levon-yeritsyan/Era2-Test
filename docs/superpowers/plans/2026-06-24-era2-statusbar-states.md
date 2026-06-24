# Era2 StatusBar 3 States Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Rebuild the chat StatusBar as a floating indicator with collapsed / single / multiple states (by active-generation count), on desktop and mobile.

**Tech Stack:** Next.js 16, next-intl (ICU plural), lucide-react, Tailwind v4

## Global Constraints

- 3 states both desktop + mobile; Russian plural via ICU; data from MOCK_TASKS
- comments/JSDoc English; icons via lucide; reuse `TaskProgress`; no overflow at 320px; dark+light
- Commits handled by the user; verify tsc/lint/build/Playwright

---

### Task 1: i18n (plural + generating titles)

- [ ] **Step 1:** Add to the `chat` block in `messages/ru.json` (after `toggleStatus`)

```json
    "statusGenerations": "{count, plural, one {# генерация} few {# генерации} many {# генераций} other {# генерации}}",
    "generating": {
      "image": "Генерация изображения",
      "video": "Генерация видео",
      "text": "Генерация текста",
      "audio": "Генерация аудио"
    }
```
(Keep existing `statusTitle`, `statusSummary`, `queued`, `openQueue`, `toggleStatus`.)

- [ ] **Step 2:** Verify — `npx tsc --noEmit`.

---

### Task 2: StatusBar rewrite

- [ ] **Step 1:** Replace `components/chat/StatusBar.tsx`

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Loader,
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

const SHADOW =
  "shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]";

type StatusBarProps = {
  tasks: Task[];
};

/** Gradient preview tile with a content-type icon. */
function Thumb({ type, large }: { type: TaskType; large?: boolean }) {
  const Icon = TYPE_ICONS[type];
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-[#3B1A0A] to-[#1A1614] text-era-accent-hi",
        large ? "h-10 w-10" : "h-7 w-7",
      )}
    >
      <Icon size={large ? 22 : 16} strokeWidth={1.5} />
    </span>
  );
}

/**
 * Floating generation indicator with three states driven by the number of
 * active tasks: collapsed pill, single card (1 active), multiple card (2+).
 * Hidden when there are no active generations.
 *
 * @param tasks - Tasks to derive active generations from.
 */
export default function StatusBar({ tasks }: StatusBarProps) {
  const t = useTranslations("chat");
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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
    if (!expanded) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setExpanded(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  if (generations.length === 0) return null;

  const openQueue = () => router.push("/queue");
  const single = generations.length === 1;
  const first = generations[0];
  const firstProcessing = first.status === "processing";

  return (
    <div
      ref={containerRef}
      className="fixed bottom-28 right-4 z-30 md:bottom-6 md:right-6"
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
          <Loader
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
            "era-menu-in w-[300px] max-w-[calc(100vw-2rem)] rounded-[18px] border border-era-accent/35 bg-era-bg-2 p-3",
            SHADOW,
          )}
        >
          <div className="flex items-center gap-2.5">
            <Loader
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
                {firstProcessing ? ` · ${first.progress}%` : ` · ${t("queued")}`}
              </span>
            </div>
            <button
              type="button"
              aria-label={t("toggleStatus")}
              onClick={() => setExpanded(false)}
              className="shrink-0 text-era-fg-mute transition-colors hover:text-era-fg"
            >
              <ChevronDown size={18} strokeWidth={1.5} />
            </button>
          </div>
          <button
            type="button"
            onClick={openQueue}
            className="mt-3 flex w-full items-center gap-2.5 text-left"
          >
            <Thumb type={first.type} large />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="truncate text-sm text-era-fg">{first.title}</span>
              {firstProcessing ? (
                <TaskProgress value={first.progress ?? 0} />
              ) : (
                <span className="text-xs text-era-fg-mute">{t("queued")}</span>
              )}
            </div>
            <ArrowRight
              size={16}
              strokeWidth={1.5}
              className="shrink-0 text-era-accent"
            />
          </button>
        </div>
      ) : (
        <div
          className={cn(
            "era-menu-in flex w-[332px] max-w-[calc(100vw-2rem)] flex-col gap-3 rounded-[18px] border border-era-accent/35 bg-era-bg-2 p-4",
            SHADOW,
          )}
        >
          <button
            type="button"
            aria-label={t("toggleStatus")}
            onClick={() => setExpanded(false)}
            className="flex items-center gap-2.5 text-left"
          >
            <Loader
              size={18}
              strokeWidth={1.5}
              className="shrink-0 animate-spin text-era-accent"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium text-era-fg">
                {t("statusTitle")}
              </span>
              <span className="text-xs text-era-fg-mute">
                {t("statusSummary", { count: generations.length, percent })}
              </span>
            </span>
            <ChevronDown
              size={18}
              strokeWidth={1.5}
              className="shrink-0 text-era-fg-mute"
            />
          </button>

          <div className="flex flex-col gap-2.5">
            {generations.map((generation) => {
              const isProcessing = generation.status === "processing";
              return (
                <div key={generation.id} className="flex items-center gap-2.5">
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
                    {isProcessing ? `${generation.progress}%` : t("queued")}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={openQueue}
            className="flex items-center gap-1 border-t border-form-border pt-3 text-sm font-medium text-era-accent"
          >
            {t("openQueue")} <ArrowRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2:** Verify — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`.

---

### Task 3: Final verification (Playwright)

- [ ] **Step 1:** Desktop `/chat`: collapsed pill «3 генерации · 46%» bottom-right. Click → multiple card (2 progress rows + 1 «в очереди», «Открыть очередь →»). Chevron → back to pill. «Открыть очередь» → /queue. Esc collapses.
- [ ] **Step 2:** Single state (temporary check or reasoning): with 1 active task it renders the single card (title «Генерация …», model · %, thumb + prompt + progress).
- [ ] **Step 3:** Mobile 390/320: pill bottom-right above composer, expand within viewport, no overflow. Dark + light.

---

## Self-Review

**Spec coverage:** collapsed pill + plural (T1/T2), single card (T2), multiple card (T2), state machine + hide-when-empty + Esc/outside collapse (T2), positioning desktop/mobile (T2), i18n plural + generating (T1), verification (T3). ✅

**Placeholder scan:** none.

**Type consistency:** `StatusBar` takes `tasks: Task[]` (page already passes `MOCK_TASKS`). `TaskType` icon map complete. Reuses `TaskProgress` (value: number). `statusGenerations`/`statusSummary` params match calls. No ref reads during render (effect only) → no `react-hooks/refs` issue.
