# Era2 Task Context Menu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Adaptive «⋯» context menu on queue task cards (status-dependent items) + a lightweight toast system with undo-delete.

**Architecture:** `ToastProvider` (context + bottom toaster) wraps the app. `TaskMenu` renders a desktop popover (flip up/down) or mobile bottom-sheet, reusing the AccountMenu a11y pattern and `MenuItem` (with a new `dense` variant). `TaskActions` composes the primary button + `TaskMenu`. The Queue page implements `handleTaskAction` (cancel/retry/duplicate/promote/delete) with toasts; delete supports undo.

**Tech Stack:** Next.js 16, next-intl, next-themes, lucide-react, Tailwind v4

## Global Constraints

- core actions real; details/download/share = toast placeholders; copyPrompt copies the title
- comments/JSDoc English; icons via lucide; no overflow at 320px; dark + light
- Commits handled by the user
- Reuse `era-menu-in` for both popover and sheet (no new keyframe)
- Verify: `tsc`, `lint`, `build`, Playwright

---

### Task 1: types + i18n

**Files:** `types/index.ts`, `messages/ru.json`

- [ ] **Step 1:** Append to `types/index.ts`

```ts
/** Mutating actions a task context menu can dispatch to the queue. */
export type TaskAction = "retry" | "duplicate" | "promote" | "cancel" | "delete";
```

- [ ] **Step 2:** Replace the `queue` block in `messages/ru.json`

```json
  "queue": {
    "title": "Очередь генераций",
    "subtitle": "Все ваши задачи в реальном времени",
    "clearDone": "Очистить готовые",
    "menuTrigger": "Действия с задачей",
    "details": "Подробности",
    "cancel": "Отменить",
    "download": "Скачать",
    "retry": "Повторить",
    "duplicate": "Дублировать",
    "copyPrompt": "Копировать промпт",
    "share": "Поделиться",
    "promote": "Поднять в очереди",
    "delete": "Удалить",
    "toast": {
      "soon": "Скоро",
      "promptCopied": "Промпт скопирован",
      "deleted": "Задача удалена",
      "undo": "Отменить",
      "cancelled": "Задача отменена",
      "retried": "Задача добавлена в очередь",
      "duplicated": "Задача продублирована",
      "promoted": "Поднято в очереди"
    }
  },
```

- [ ] **Step 3:** Verify — `npx tsc --noEmit` (other files still old — fine).

---

### Task 2: ToastProvider + layout wrap

**Files:** `components/providers/ToastProvider.tsx` (new), `app/layout.tsx`

- [ ] **Step 1:** Create `components/providers/ToastProvider.tsx`

```tsx
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

type ToastInput = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

type ToastItem = ToastInput & { id: number };

type ToastContextValue = {
  showToast: (toast: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

/**
 * Access the toast API. Must be used within ToastProvider.
 */
export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}

/**
 * Provides a lightweight toast queue rendered at the bottom of the screen.
 * Each toast auto-dismisses after 5s; toasts may carry an undo action.
 *
 * @param children - The application subtree.
 */
export default function ToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: ToastInput) => {
      const id = (idRef.current += 1);
      setToasts((prev) => [...prev, { ...toast, id }]);
      setTimeout(() => dismiss(id), 5000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="era-menu-in pointer-events-auto flex items-center gap-3 rounded-[12px] border border-era-line bg-era-bg-2 px-4 py-3 text-sm text-era-fg shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]"
          >
            <span>{toast.message}</span>
            {toast.actionLabel ? (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismiss(toast.id);
                }}
                className="font-medium text-era-accent transition-colors hover:text-era-accent-2"
              >
                {toast.actionLabel}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
```

- [ ] **Step 2:** In `app/layout.tsx`, import and nest ToastProvider inside ThemeProvider

```tsx
import ThemeProvider from "@/components/providers/ThemeProvider";
import ToastProvider from "@/components/providers/ToastProvider";
```
and
```tsx
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>
            <ToastProvider>{children}</ToastProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
```

- [ ] **Step 3:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 3: MenuItem dense variant

**Files:** `components/layout/MenuItem.tsx`

- [ ] **Step 1:** Update `MenuItem.tsx` — add `dense` prop

```tsx
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type MenuItemProps = {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  destructive?: boolean;
  dense?: boolean;
  right?: React.ReactNode;
  onClick?: () => void;
};

/**
 * A single row in a dropdown / context menu.
 *
 * @param icon - Leading Lucide icon.
 * @param label - Row label.
 * @param active - Whether this row represents the current section.
 * @param destructive - Whether this is a destructive action (e.g. delete).
 * @param dense - Compact 36px row with an 18px icon (context menus).
 * @param right - Optional trailing element (checkmark, shortcut).
 * @param onClick - Click handler.
 */
export default function MenuItem({
  icon: Icon,
  label,
  active = false,
  destructive = false,
  dense = false,
  right,
  onClick,
}: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-[10px] text-sm font-medium outline-none transition-colors focus-visible:ring-1 focus-visible:ring-era-accent",
        dense ? "h-9 px-2.5" : "h-10 px-3",
        active
          ? "bg-era-accent-soft text-era-accent"
          : destructive
            ? "text-destructive hover:bg-era-danger-soft"
            : "text-era-fg-dim hover:bg-secondary hover:text-era-fg",
      )}
    >
      <Icon size={dense ? 18 : 20} strokeWidth={1.5} className="shrink-0" />
      <span className="flex-1 text-left">{label}</span>
      {right}
    </button>
  );
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 4: TaskMenu

**Files:** `components/queue/TaskMenu.tsx` (new)

- [ ] **Step 1:** Create `components/queue/TaskMenu.tsx`

```tsx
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
      run: () => void;
    };

/**
 * Adaptive «⋯» context menu for a queue task. Items depend on task status.
 * Desktop popover (flips up when low on space) / mobile bottom-sheet, fully
 * keyboard accessible.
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
      case "Escape":
        event.preventDefault();
        close();
        break;
    }
  };

  const placeholder = () => {
    close();
    showToast({ message: tToast("soon") });
  };

  const copyPrompt = () => {
    close();
    void navigator.clipboard?.writeText(task.title);
    showToast({ message: tToast("promptCopied") });
  };

  const dispatch = (action: TaskAction) => {
    close();
    onTaskAction(action, task.id);
  };

  const getEntries = (status: TaskStatus): MenuEntry[] => {
    const details: MenuEntry = {
      type: "item",
      key: "details",
      icon: Info,
      label: t("details"),
      run: placeholder,
    };
    const copyP: MenuEntry = {
      type: "item",
      key: "copyPrompt",
      icon: ClipboardCopy,
      label: t("copyPrompt"),
      run: copyPrompt,
    };
    const download: MenuEntry = {
      type: "item",
      key: "download",
      icon: Download,
      label: t("download"),
      run: placeholder,
    };
    const share: MenuEntry = {
      type: "item",
      key: "share",
      icon: Share2,
      label: t("share"),
      run: placeholder,
    };
    const retry: MenuEntry = {
      type: "item",
      key: "retry",
      icon: RotateCcw,
      label: t("retry"),
      run: () => dispatch("retry"),
    };
    const duplicate: MenuEntry = {
      type: "item",
      key: "duplicate",
      icon: Copy,
      label: t("duplicate"),
      run: () => dispatch("duplicate"),
    };
    const promote: MenuEntry = {
      type: "item",
      key: "promote",
      icon: ArrowUp,
      label: t("promote"),
      run: () => dispatch("promote"),
    };
    const cancel: MenuEntry = {
      type: "item",
      key: "cancel",
      icon: X,
      label: t("cancel"),
      run: () => dispatch("cancel"),
    };
    const divider: MenuEntry = { type: "divider" };
    const remove: MenuEntry = {
      type: "item",
      key: "delete",
      icon: Trash2,
      label: t("delete"),
      destructive: true,
      run: () => dispatch("delete"),
    };

    switch (status) {
      case "processing":
        return [details, copyP, cancel, divider, remove];
      case "queued":
        return [details, copyP, promote, cancel, divider, remove];
      case "done":
        return [details, download, share, retry, duplicate, copyP, divider, remove];
      case "error":
        return [details, retry, copyP, divider, remove];
      case "cancelled":
        return [details, retry, duplicate, copyP, divider, remove];
    }
  };

  const entries = getEntries(task.status);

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
          />
          <div
            ref={menuRef}
            role="menu"
            aria-label={t("menuTrigger")}
            onKeyDown={handleMenuKeyDown}
            className={cn(
              "era-menu-in z-50 rounded-[16px] border border-era-line bg-era-bg-2 p-2 shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]",
              "fixed inset-x-4 bottom-4",
              "md:absolute md:inset-x-auto md:bottom-auto md:right-0 md:w-[220px]",
              direction === "up"
                ? "md:top-auto md:bottom-full md:mb-1.5"
                : "md:top-full md:mt-1.5",
            )}
          >
            {entries.map((entry, index) =>
              entry.type === "divider" ? (
                <div key={`divider-${index}`} className="my-1 h-px bg-era-line" />
              ) : (
                <MenuItem
                  key={entry.key}
                  dense
                  icon={entry.icon}
                  label={entry.label}
                  destructive={entry.destructive}
                  onClick={entry.run}
                />
              ),
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 5: TaskActions rewrite

**Files:** `components/queue/TaskActions.tsx`

- [ ] **Step 1:** Replace `TaskActions.tsx`

```tsx
"use client";

import { X, Download, RotateCcw, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useToast } from "@/components/providers/ToastProvider";
import TaskMenu from "@/components/queue/TaskMenu";
import { cn } from "@/lib/utils/cn";
import type { Task, TaskAction, TaskStatus } from "@/types";

type TaskActionsProps = {
  task: Task;
  onTaskAction: (action: TaskAction, id: string) => void;
  className?: string;
};

const PRIMARY: Partial<
  Record<TaskStatus, { icon: LucideIcon; key: string; action?: TaskAction }>
> = {
  processing: { icon: X, key: "cancel", action: "cancel" },
  done: { icon: Download, key: "download" },
  error: { icon: RotateCcw, key: "retry", action: "retry" },
  cancelled: { icon: RotateCcw, key: "retry", action: "retry" },
};

/**
 * Task action cluster: a status-specific primary button plus the «⋯» menu.
 *
 * @param task - The task these actions apply to.
 * @param onTaskAction - Dispatcher for queue-mutating actions.
 * @param className - Extra classes for the wrapper.
 */
export default function TaskActions({
  task,
  onTaskAction,
  className,
}: TaskActionsProps) {
  const t = useTranslations("queue");
  const tToast = useTranslations("queue.toast");
  const { showToast } = useToast();

  const primary = PRIMARY[task.status];
  const PrimaryIcon = primary?.icon;

  const handlePrimary = () => {
    if (primary?.action) {
      onTaskAction(primary.action, task.id);
    } else {
      showToast({ message: tToast("soon") });
    }
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {primary && PrimaryIcon ? (
        <button
          type="button"
          aria-label={t(primary.key)}
          onClick={handlePrimary}
          className="flex h-8 w-8 items-center justify-center rounded-full text-era-fg-low transition-colors hover:bg-era-bg-2 hover:text-era-fg"
        >
          <PrimaryIcon size={18} strokeWidth={1.5} />
        </button>
      ) : null}
      <TaskMenu task={task} onTaskAction={onTaskAction} />
    </div>
  );
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 6: TaskCard + TaskList thread task/handlers

**Files:** `components/queue/TaskCard.tsx`, `components/queue/TaskList.tsx`

- [ ] **Step 1:** Replace `TaskCard.tsx`

```tsx
import Badge from "@/components/ui/Badge";
import TaskThumb from "@/components/queue/TaskThumb";
import TaskMeta from "@/components/queue/TaskMeta";
import TaskProgress from "@/components/queue/TaskProgress";
import TaskActions from "@/components/queue/TaskActions";
import { cn } from "@/lib/utils/cn";
import type { Task, TaskAction } from "@/types";

type TaskCardProps = {
  task: Task;
  onTaskAction: (action: TaskAction, id: string) => void;
};

/**
 * Single queue task. Vertical layout on mobile, horizontal on desktop,
 * sharing the same subcomponents.
 *
 * @param task - The task to render.
 * @param onTaskAction - Dispatcher for queue-mutating actions.
 */
export default function TaskCard({ task, onTaskAction }: TaskCardProps) {
  const { title, status, type, model, meta, progress } = task;
  const isProcessing = status === "processing";
  const borderClass = isProcessing ? "border-era-accent/35" : "border-era-line";
  const percent = isProcessing ? (
    <span className="text-sm font-medium text-era-accent-2">{progress}%</span>
  ) : null;

  return (
    <>
      {/* Mobile: vertical */}
      <div
        className={cn(
          "flex flex-col gap-3 rounded-task border bg-card p-3.5 md:hidden",
          borderClass,
        )}
      >
        <div className="flex items-start gap-3">
          <TaskThumb type={type} />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="line-clamp-2 text-base font-medium leading-[140%] text-era-fg">
              {title}
            </span>
            <TaskMeta model={model} meta={meta} />
          </div>
        </div>
        {isProcessing ? <TaskProgress value={progress ?? 0} /> : null}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge status={status} />
            {percent}
          </div>
          <TaskActions task={task} onTaskAction={onTaskAction} />
        </div>
      </div>

      {/* Desktop: horizontal */}
      <div
        className={cn(
          "hidden rounded-task border bg-card px-4 py-[14px] md:flex md:items-center md:gap-4",
          borderClass,
        )}
      >
        <TaskThumb type={type} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-base font-medium leading-[150%] text-era-fg">
            {title}
          </span>
          <TaskMeta model={model} meta={meta} />
          {isProcessing ? <TaskProgress value={progress ?? 0} /> : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Badge status={status} />
          {percent}
          <TaskActions task={task} onTaskAction={onTaskAction} />
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2:** Replace `TaskList.tsx`

```tsx
import TaskCard from "@/components/queue/TaskCard";
import type { Task, TaskAction } from "@/types";

type TaskListProps = {
  tasks: Task[];
  onTaskAction: (action: TaskAction, id: string) => void;
};

/**
 * Vertical list of task cards.
 *
 * @param tasks - Tasks to render.
 * @param onTaskAction - Dispatcher passed to each card.
 */
export default function TaskList({ tasks, onTaskAction }: TaskListProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onTaskAction={onTaskAction} />
      ))}
    </div>
  );
}
```

- [ ] **Step 3:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 7: Queue page handlers + undo

**Files:** `app/queue/page.tsx`

- [ ] **Step 1:** Replace `app/queue/page.tsx`

```tsx
"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import Header from "@/components/layout/Header";
import TitleRow from "@/components/queue/TitleRow";
import StatsBar from "@/components/queue/StatsBar";
import Toolbar, { type TaskFilter } from "@/components/queue/Toolbar";
import TaskList from "@/components/queue/TaskList";
import { useToast } from "@/components/providers/ToastProvider";
import { MOCK_TASKS } from "@/lib/mockData";
import type { Task, TaskAction } from "@/types";

/**
 * Queue page — generation queue with stats, filters, search, and rich task
 * cards whose context menus dispatch queue actions.
 */
export default function QueuePage() {
  const tToast = useTranslations("queue.toast");
  const { showToast } = useToast();

  const [filter, setFilter] = useState<TaskFilter>("all");
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);

  const stats = useMemo(
    () => ({
      queued: tasks.filter((t) => t.status === "queued").length,
      processing: tasks.filter((t) => t.status === "processing").length,
      done: tasks.filter((t) => t.status === "done").length,
      error: tasks.filter((t) => t.status === "error").length,
    }),
    [tasks],
  );

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchesFilter = filter === "all" || t.status === filter;
      const matchesQuery =
        query === "" || t.title.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
  }, [tasks, filter, search]);

  const handleTaskAction = (action: TaskAction, id: string) => {
    if (action === "delete") {
      const index = tasks.findIndex((t) => t.id === id);
      if (index === -1) return;
      const removed = tasks[index];
      setTasks((prev) => prev.filter((t) => t.id !== id));
      showToast({
        message: tToast("deleted"),
        actionLabel: tToast("undo"),
        onAction: () =>
          setTasks((prev) => {
            const next = [...prev];
            next.splice(Math.min(index, next.length), 0, removed);
            return next;
          }),
      });
      return;
    }

    setTasks((prev) => {
      const index = prev.findIndex((t) => t.id === id);
      if (index === -1) return prev;
      const target = prev[index];

      switch (action) {
        case "cancel": {
          const next = [...prev];
          next[index] = { ...target, status: "cancelled", progress: undefined };
          return next;
        }
        case "promote": {
          const next = prev.filter((t) => t.id !== id);
          next.unshift(target);
          return next;
        }
        case "retry":
        case "duplicate": {
          const copy: Task = {
            ...target,
            id: crypto.randomUUID(),
            status: "queued",
            progress: undefined,
          };
          return [copy, ...prev];
        }
        default:
          return prev;
      }
    });

    const messages: Record<Exclude<TaskAction, "delete">, string> = {
      cancel: tToast("cancelled"),
      retry: tToast("retried"),
      duplicate: tToast("duplicated"),
      promote: tToast("promoted"),
    };
    showToast({ message: messages[action] });
  };

  const handleClearDone = () =>
    setTasks((prev) => prev.filter((t) => t.status !== "done"));

  return (
    <main className="flex flex-1 flex-col bg-era-bg">
      <Header onSearchChange={setSearch} />
      <section className="mx-auto flex w-full max-w-[1248px] flex-col gap-5 px-4 pb-12 pt-6 md:gap-6 md:px-8 md:py-10 lg:px-16">
        <TitleRow onClearDone={handleClearDone} />
        <StatsBar
          queued={stats.queued}
          processing={stats.processing}
          done={stats.done}
          error={stats.error}
        />
        <Toolbar activeFilter={filter} onFilterChange={setFilter} />
        <TaskList tasks={visibleTasks} onTaskAction={handleTaskAction} />
      </section>
    </main>
  );
}
```

- [ ] **Step 2:** Verify — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`.

---

### Task 8: Final verification (Playwright)

- [ ] **Step 1:** Dev server. On `/queue`, open «⋯» on a processing card → items: Подробности · Копировать промпт · Отменить · — · Удалить. Trigger highlighted (`bg-era-bg-3`).
- [ ] **Step 2:** Done card menu has Скачать/Поделиться/Повторить/Дублировать. Click «Копировать промпт» → toast «Промпт скопирован», menu closes.
- [ ] **Step 3:** «Удалить» → card removed + toast with «Отменить»; click undo → card restored at same position. «Отменить» on processing → status «Отменено». «Повторить»/«Дублировать» add a queued card; stats update.
- [ ] **Step 4:** Esc closes + focus returns to «⋯»; outside click closes. Bottom card flips upward. 320px mobile → bottom-sheet with backdrop, no overflow. Dark + light readable. Screenshot.

---

## Self-Review

**Spec coverage:** toast system (T2), MenuItem dense (T3), TaskMenu adaptive + flip + sheet + a11y (T4), TaskActions primary+menu (T5), card/list threading (T6), page actions incl undo-delete + stats (T7), i18n + TaskAction type (T1), verification (T8). ✅

**Placeholder scan:** none (details/download/share intentionally toast-only).

**Type consistency:** `TaskAction` defined T1, consumed in TaskMenu/TaskActions/TaskCard/TaskList/page with identical `(action, id)` signature; `Task` passed whole into TaskActions/TaskMenu; `useToast` imported from ToastProvider everywhere; primary `action?` optional (done has none → placeholder). Old `onAction`/`status`-only props fully replaced (T5/T6). `crypto.randomUUID()` returns string for `Task.id`.
