# Era2 Queue Rich Cards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Implement the detailed Figma mobile Queue spec — rich task cards (type icon, model badge, meta, progress, status+percent, per-status actions), titled header with subtitle, stat dots, solid-orange chips, mobile search icon button — across both mobile and desktop layouts.

**Architecture:** Expand the Task data model; add success/secondary tokens; split the task card into focused subcomponents (Thumb, Meta, Progress, Actions) composed by a responsive `TaskCard` with separate mobile/desktop layout blocks. Header search collapses to an icon button on mobile.

**Tech Stack:** Next.js 16, Tailwind v4, next-intl, next-themes, lucide-react, date-fns

## Global Constraints

- scope = mobile + desktop; rename processing → «Идёт»; add a sensible success green
- All comments/JSDoc English; icons via lucide props; no fixed widths > 320px on mobile
- Progress-bar fill width is data-driven → an inline `style` width is the one allowed exception
- Dark palette values unchanged; add only `era-success`, `era-success-soft`, `secondary`
- Stats numbers computed from the task list
- Commits handled by the user
- Verify: `tsc`, `lint`, `build`, Playwright at 320/390/768/1440 in dark + light

## File Map

| File | Action |
|------|--------|
| `types/index.ts` | add TaskType, +cancelled, Task fields |
| `app/globals.css` | add success + secondary tokens (dark/light) |
| `messages/ru.json` | «Идёт», cancelled, title/subtitle, actions, nav.search |
| `lib/mockData.ts` | 6 rich tasks |
| `components/layout/Logo.tsx` | era2 → 20px |
| `components/layout/SearchButton.tsx` | NEW mobile icon button |
| `components/layout/UserAvatar.tsx` | spec gradient |
| `components/layout/Header.tsx` | SearchBar desktop / SearchButton mobile |
| `components/queue/TitleRow.tsx` | title + subtitle, clear desktop-only |
| `components/queue/StatsBar.tsx` | dots, padding 14/gap6 |
| `components/queue/Toolbar.tsx` | solid-orange active, secondary inactive, px-3.5 h-34 |
| `components/ui/Badge.tsx` | +cancelled, green done |
| `components/queue/TaskThumb.tsx` | type icon (rewrite) |
| `components/queue/TaskMeta.tsx` | NEW |
| `components/queue/TaskProgress.tsx` | NEW |
| `components/queue/TaskActions.tsx` | NEW |
| `components/queue/TaskCard.tsx` | rewrite responsive |
| `components/queue/TaskList.tsx` | Task[], gap-2.5 |
| `components/queue/TaskMid.tsx` | DELETE |
| `components/queue/TaskRight.tsx` | DELETE |
| `app/queue/page.tsx` | wire data, body padding |

---

### Task 1: Data model + tokens + i18n

**Files:** `types/index.ts`, `app/globals.css`, `messages/ru.json`

- [ ] **Step 1:** Replace the task types at the top of `types/index.ts` (keep `ChatMessage`, `ComposerTab` as-is)

```ts
/** Content type of a generation task (drives the thumbnail icon). */
export type TaskType = "image" | "video" | "text" | "audio";

/** Current processing status of a task in the generation queue. */
export type TaskStatus =
  | "queued"
  | "processing"
  | "done"
  | "error"
  | "cancelled";

/**
 * Represents a single task in the generation queue.
 */
export type Task = {
  /** Unique identifier for the task. */
  id: string;
  /** Display title shown in the queue list. */
  title: string;
  /** Current processing status. */
  status: TaskStatus;
  /** Content type, used to pick the thumbnail icon. */
  type: TaskType;
  /** Generation model name, e.g. "Midjourney v6". */
  model: string;
  /** Secondary meta line after the model badge, e.g. "≈ 30 сек · 80 cr". */
  meta: string;
  /** Completion percent (0–100); present only for `processing`. */
  progress?: number;
  /** ISO 8601 timestamp of when the task was created. */
  createdAt: string;
};
```

- [ ] **Step 2:** In `app/globals.css`, add tokens to the `:root, .dark` block (after `--era-danger-soft`)

```css
  --era-success: #3fb950;
  --era-success-soft: #0f2a16;
  --secondary: #1a1514;
```

- [ ] **Step 3:** Add to the `.light` block (after `--era-danger-soft`)

```css
  --era-success: #1a7f37;
  --era-success-soft: #dcfce7;
  --secondary: #efe8e3;
```

- [ ] **Step 4:** Add to `@theme inline` color section (after `--color-era-danger-soft`)

```css
  --color-era-success: var(--era-success);
  --color-era-success-soft: var(--era-success-soft);
  --color-secondary: var(--secondary);
```

- [ ] **Step 5:** Update `messages/ru.json` — replace the `nav`, `queue`, `filters`, `status` blocks

```json
  "nav": {
    "queue": "Очередь",
    "chat": "Чат",
    "search": "Поиск",
    "searchPlaceholder": "Поиск моделей",
    "toggleTheme": "Переключить тему",
    "account": "Аккаунт"
  },
  "queue": {
    "title": "Очередь генераций",
    "subtitle": "Все ваши задачи в реальном времени",
    "clearDone": "Очистить готовые",
    "deleteTask": "Удалить задачу",
    "cancel": "Отменить",
    "download": "Скачать",
    "retry": "Повторить",
    "more": "Действия"
  },
  "filters": {
    "all": "Все",
    "queued": "В очереди",
    "processing": "Идёт",
    "done": "Готово",
    "error": "Ошибка"
  },
  "status": {
    "queued": "В очереди",
    "processing": "Идёт",
    "done": "Готово",
    "error": "Ошибка",
    "cancelled": "Отменено"
  },
```

- [ ] **Step 6:** Verify — `npx tsc --noEmit` (will show errors in files using old Task shape — expected until later tasks; run `npm run lint` after Task 11).

---

### Task 2: Mock data

**Files:** `lib/mockData.ts`

- [ ] **Step 1:** Replace `MOCK_TASKS` (keep `MOCK_MESSAGES`, `MOCK_STATUS_ITEMS`)

```ts
import type { Task } from "@/types";
import type { ChatMessage } from "@/types";
import type { StatusState } from "@/components/chat/StatusBarItem";

/** Sample tasks used to populate the Queue page. */
export const MOCK_TASKS: Task[] = [
  {
    id: "1",
    title: "Неоновый киберпанк-город под дождём",
    status: "processing",
    type: "image",
    model: "Midjourney v6",
    meta: "≈ 30 сек · 80 cr",
    progress: 64,
    createdAt: "2026-06-24T12:00:00",
  },
  {
    id: "2",
    title: "Дрон-облёт горного озера на рассвете",
    status: "processing",
    type: "video",
    model: "Kling 3.0",
    meta: "≈ 2 мин · 150 cr",
    progress: 28,
    createdAt: "2026-06-24T11:58:00",
  },
  {
    id: "3",
    title: "Сценарий рекламного ролика для кофейни",
    status: "queued",
    type: "text",
    model: "GPT-4o",
    meta: "позиция 3 · 6 cr",
    createdAt: "2026-06-24T11:55:00",
  },
  {
    id: "4",
    title: "Минималистичный логотип кофейни",
    status: "done",
    type: "image",
    model: "Flux",
    meta: "за 12 сек · 80 cr",
    createdAt: "2026-06-24T11:50:00",
  },
  {
    id: "5",
    title: "Озвучка приветствия мужским голосом",
    status: "error",
    type: "audio",
    model: "ElevenLabs",
    meta: "недостаточно кредитов",
    createdAt: "2026-06-24T11:42:00",
  },
  {
    id: "6",
    title: "Постер ретро-футуризм",
    status: "cancelled",
    type: "image",
    model: "Seedream",
    meta: "отменено вручную",
    createdAt: "2026-06-24T11:30:00",
  },
];
```

(Leave the existing `MOCK_MESSAGES` and `MOCK_STATUS_ITEMS` definitions below unchanged.)

---

### Task 3: Header — Logo size, SearchButton, avatar gradient, responsive

**Files:** `components/layout/Logo.tsx`, `components/layout/SearchButton.tsx` (new), `components/layout/UserAvatar.tsx`, `components/layout/Header.tsx`

- [ ] **Step 1:** In `Logo.tsx`, change the `era2` span to 20px

```tsx
      <span className="text-xl font-semibold text-era-fg">era2</span>
```

- [ ] **Step 2:** Create `components/layout/SearchButton.tsx`

```tsx
"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

/**
 * Mobile search affordance: a round icon button standing in for the search
 * field, which is collapsed on small screens.
 *
 * @param className - Extra classes for the button.
 */
export default function SearchButton({ className }: { className?: string }) {
  const t = useTranslations("nav");

  return (
    <button
      type="button"
      aria-label={t("search")}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border border-era-line bg-era-bg-1 text-era-fg-mute transition-colors hover:text-era-fg",
        className,
      )}
    >
      <Search size={18} strokeWidth={1.5} />
    </button>
  );
}
```

- [ ] **Step 3:** In `UserAvatar.tsx`, set the spec gradient

```tsx
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#8C4D99] to-[#4D3380] text-sm font-medium text-white",
        className,
      )}
```

- [ ] **Step 4:** Replace `Header.tsx` body (search bar desktop-only, search button mobile-only)

```tsx
"use client";

import { useState } from "react";
import Logo from "@/components/layout/Logo";
import SearchBar from "@/components/layout/SearchBar";
import SearchButton from "@/components/layout/SearchButton";
import ThemeToggle from "@/components/layout/ThemeToggle";
import UserAvatar from "@/components/layout/UserAvatar";

type HeaderProps = {
  onSearchChange?: (value: string) => void;
};

/**
 * Shared top bar: logo, search, theme toggle, and account avatar. Search is a
 * full field on desktop and a collapsed icon button on mobile.
 *
 * @param onSearchChange - Optional handler invoked with the search query.
 */
export default function Header({ onSearchChange }: HeaderProps) {
  const [search, setSearch] = useState("");

  const handleChange = (value: string) => {
    setSearch(value);
    onSearchChange?.(value);
  };

  return (
    <header className="flex h-16 items-center gap-2 border-b border-form-border bg-era-bg px-4 sm:gap-3 md:px-6">
      <Logo className="shrink-0" />
      <SearchBar
        value={search}
        onChange={handleChange}
        className="ml-auto hidden w-full min-w-0 max-w-[240px] md:flex md:max-w-[280px]"
      />
      <SearchButton className="ml-auto shrink-0 md:hidden" />
      <ThemeToggle className="shrink-0" />
      <UserAvatar className="shrink-0" />
    </header>
  );
}
```

- [ ] **Step 5:** Verify — `npx tsc --noEmit` (Task-2 files OK; queue components still old — expected).

---

### Task 4: TitleRow — title + subtitle, clear desktop-only

**Files:** `components/queue/TitleRow.tsx`

- [ ] **Step 1:** Replace `TitleRow.tsx`

```tsx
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
      <Button
        variant="ghost"
        size="sm"
        icon={Trash2}
        onClick={onClearDone}
        className="hidden md:inline-flex"
      >
        {t("clearDone")}
      </Button>
    </div>
  );
}
```

---

### Task 5: StatsBar — dots, «Идёт», padding/gap

**Files:** `components/queue/StatsBar.tsx`

- [ ] **Step 1:** Replace `StatsBar.tsx`

```tsx
"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

type StatsBarProps = {
  queued: number;
  processing: number;
  done: number;
  error: number;
};

/**
 * Row of four task counters with colored status dots: queued, processing,
 * done, error. 2×2 grid on mobile, single row on desktop.
 *
 * @param queued - Number of queued tasks.
 * @param processing - Number of in-progress tasks.
 * @param done - Number of completed tasks.
 * @param error - Number of failed tasks.
 */
export default function StatsBar({
  queued,
  processing,
  done,
  error,
}: StatsBarProps) {
  const t = useTranslations("status");

  const stats = [
    { key: "queued", value: queued, dot: "bg-era-fg-mute" },
    { key: "processing", value: processing, dot: "bg-era-accent" },
    { key: "done", value: done, dot: "bg-era-success" },
    { key: "error", value: error, dot: "bg-destructive" },
  ];

  return (
    <div className="grid grid-cols-2 gap-2.5 md:flex md:gap-3">
      {stats.map((stat) => (
        <div
          key={stat.key}
          className="flex flex-col gap-1.5 rounded-task border border-era-line bg-era-bg-1 p-3.5 md:flex-1"
        >
          <span className="flex items-center gap-2 text-sm text-era-fg-mute">
            <span className={cn("h-1.5 w-1.5 rounded-full", stat.dot)} />
            {t(stat.key)}
          </span>
          <span className="text-[24px] font-semibold leading-[120%] tracking-[-0.015em] text-era-fg">
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}
```

---

### Task 6: Toolbar — solid-orange active, secondary inactive

**Files:** `components/queue/Toolbar.tsx`

- [ ] **Step 1:** Replace the chip `<button>` className block

```tsx
          className={cn(
            "flex h-[34px] shrink-0 items-center rounded-full px-3.5 text-sm transition-colors",
            activeFilter === key
              ? "bg-era-accent text-white"
              : "bg-secondary text-era-fg-mute hover:text-era-fg",
          )}
```

(container stays `flex gap-2 overflow-x-auto md:gap-3`)

---

### Task 7: Badge — cancelled + green done

**Files:** `components/ui/Badge.tsx`

- [ ] **Step 1:** Replace `STATUS_STYLES`

```ts
const STATUS_STYLES: Record<TaskStatus, string> = {
  queued: "bg-era-bg-2 text-era-fg-mute border-era-line",
  processing: "bg-era-accent-soft text-era-accent-2 border-era-accent/35",
  done: "bg-era-success-soft text-era-success border-era-success/35",
  error: "bg-era-danger-soft text-destructive border-destructive/35",
  cancelled: "bg-era-bg-2 text-era-fg-low border-era-line",
};
```

(The component already renders `t(status)` and an optional `icon` — no other change.)

---

### Task 8: Task subcomponents — Thumb, Meta, Progress, Actions

**Files:** `components/queue/TaskThumb.tsx` (rewrite), `TaskMeta.tsx` (new), `TaskProgress.tsx` (new), `TaskActions.tsx` (new)

- [ ] **Step 1:** Rewrite `components/queue/TaskThumb.tsx`

```tsx
import { Contrast, Play, MessageSquare, Music, type LucideIcon } from "lucide-react";
import type { TaskType } from "@/types";

const TYPE_ICONS: Record<TaskType, LucideIcon> = {
  image: Contrast,
  video: Play,
  text: MessageSquare,
  audio: Music,
};

/**
 * 56×56 task preview tile: gradient background with a content-type icon.
 *
 * @param type - Task content type, selecting the icon.
 */
export default function TaskThumb({ type }: { type: TaskType }) {
  const Icon = TYPE_ICONS[type];

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-thumb bg-gradient-to-br from-[#3B1A0A] to-[#1A1614] text-era-accent-hi">
      <Icon size={22} strokeWidth={1.5} />
    </div>
  );
}
```

- [ ] **Step 2:** Create `components/queue/TaskMeta.tsx`

```tsx
type TaskMetaProps = {
  model: string;
  meta: string;
};

/**
 * Task meta row: an orange model badge followed by secondary meta text.
 *
 * @param model - Generation model name.
 * @param meta - Secondary meta string (time / price / position).
 */
export default function TaskMeta({ model, meta }: TaskMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <span className="flex items-center gap-1.5 font-mono text-era-accent-2">
        <span className="h-1.5 w-1.5 rounded-full bg-era-accent" />
        {model}
      </span>
      <span className="text-era-fg-mute">{meta}</span>
    </div>
  );
}
```

- [ ] **Step 3:** Create `components/queue/TaskProgress.tsx`

```tsx
type TaskProgressProps = {
  value: number;
};

/**
 * Thin progress bar for in-progress tasks.
 *
 * @param value - Completion percent (0–100).
 */
export default function TaskProgress({ value }: TaskProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className="h-[5px] w-full overflow-hidden rounded-full bg-era-bg-3">
      {/* Width is data-driven, so it must be an inline style. */}
      <div
        className="h-full rounded-full bg-era-accent"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
```

- [ ] **Step 4:** Create `components/queue/TaskActions.tsx`

```tsx
"use client";

import {
  X,
  Download,
  RotateCcw,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { TaskStatus } from "@/types";
import { cn } from "@/lib/utils/cn";

type TaskActionsProps = {
  status: TaskStatus;
  onAction?: () => void;
  className?: string;
};

const PRIMARY: Partial<Record<TaskStatus, { icon: LucideIcon; key: string }>> = {
  processing: { icon: X, key: "cancel" },
  done: { icon: Download, key: "download" },
  error: { icon: RotateCcw, key: "retry" },
  cancelled: { icon: RotateCcw, key: "retry" },
};

/**
 * Per-status action buttons: a status-specific primary action plus a "more"
 * button.
 *
 * @param status - Task status selecting the primary action.
 * @param onAction - Handler invoked when the primary action is clicked.
 * @param className - Extra classes for the wrapper.
 */
export default function TaskActions({
  status,
  onAction,
  className,
}: TaskActionsProps) {
  const t = useTranslations("queue");
  const primary = PRIMARY[status];
  const PrimaryIcon = primary?.icon;

  const buttonClass =
    "flex h-8 w-8 items-center justify-center rounded-full text-era-fg-low transition-colors hover:bg-era-bg-2 hover:text-era-fg";

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {primary && PrimaryIcon ? (
        <button
          type="button"
          aria-label={t(primary.key)}
          onClick={onAction}
          className={buttonClass}
        >
          <PrimaryIcon size={18} strokeWidth={1.5} />
        </button>
      ) : null}
      <button type="button" aria-label={t("more")} className={buttonClass}>
        <MoreHorizontal size={18} strokeWidth={1.5} />
      </button>
    </div>
  );
}
```

---

### Task 9: TaskCard (responsive) + TaskList

**Files:** `components/queue/TaskCard.tsx` (rewrite), `components/queue/TaskList.tsx` (rewrite), delete `TaskMid.tsx`, `TaskRight.tsx`

- [ ] **Step 1:** Rewrite `components/queue/TaskCard.tsx`

```tsx
import Badge from "@/components/ui/Badge";
import TaskThumb from "@/components/queue/TaskThumb";
import TaskMeta from "@/components/queue/TaskMeta";
import TaskProgress from "@/components/queue/TaskProgress";
import TaskActions from "@/components/queue/TaskActions";
import { cn } from "@/lib/utils/cn";
import type { Task } from "@/types";

type TaskCardProps = Task & {
  onAction?: (id: string) => void;
};

/**
 * Single queue task. Renders a vertical layout on mobile and a horizontal
 * layout on desktop, sharing the same subcomponents.
 */
export default function TaskCard({
  id,
  title,
  status,
  type,
  model,
  meta,
  progress,
  onAction,
}: TaskCardProps) {
  const isProcessing = status === "processing";
  const borderClass = isProcessing ? "border-era-accent/35" : "border-era-line";
  const percent = isProcessing ? (
    <span className="text-sm font-medium text-era-accent-2">{progress}%</span>
  ) : null;
  const handleAction = () => onAction?.(id);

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
          <TaskActions status={status} onAction={handleAction} />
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
          <TaskActions status={status} onAction={handleAction} />
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2:** Rewrite `components/queue/TaskList.tsx`

```tsx
import TaskCard from "@/components/queue/TaskCard";
import type { Task } from "@/types";

type TaskListProps = {
  tasks: Task[];
  onAction?: (id: string) => void;
};

/**
 * Vertical list of task cards.
 *
 * @param tasks - Tasks to render.
 * @param onAction - Handler passed to each card, invoked with the task id.
 */
export default function TaskList({ tasks, onAction }: TaskListProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {tasks.map((task) => (
        <TaskCard key={task.id} {...task} onAction={onAction} />
      ))}
    </div>
  );
}
```

- [ ] **Step 3:** Delete the now-unused files

```bash
rm "components/queue/TaskMid.tsx" "components/queue/TaskRight.tsx"
```

---

### Task 10: Queue page — wire data, body padding

**Files:** `app/queue/page.tsx`

- [ ] **Step 1:** Replace `app/queue/page.tsx`

```tsx
"use client";

import { useMemo, useState } from "react";
import Header from "@/components/layout/Header";
import TitleRow from "@/components/queue/TitleRow";
import StatsBar from "@/components/queue/StatsBar";
import Toolbar, { type TaskFilter } from "@/components/queue/Toolbar";
import TaskList from "@/components/queue/TaskList";
import { MOCK_TASKS } from "@/lib/mockData";

/**
 * Queue page — generation queue with stats, filters, search, and rich task cards.
 */
export default function QueuePage() {
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState(MOCK_TASKS);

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

  const handleAction = (id: string) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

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
        <TaskList tasks={visibleTasks} onAction={handleAction} />
      </section>
    </main>
  );
}
```

---

### Task 11: Final verification

- [ ] **Step 1:** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build` — all pass.
- [ ] **Step 2:** Playwright (dev server): `/queue` at 320, 390, 768, 1440 — no horizontal overflow; mobile shows search icon button, 2×2 stats with dots, scrollable solid-orange chips, vertical rich cards with progress on «Идёт»; desktop shows horizontal rich cards. Toggle light theme — readable. Screenshot mobile + desktop.

---

## Self-Review

**Spec coverage:** data model (T1), tokens success+secondary (T1), i18n «Идёт»/cancelled/title/subtitle/actions (T1), mock (T2), header search icon + avatar + logo 20px (T3), title+subtitle clear-desktop (T4), stat dots + padding (T5), chips solid/secondary/px-3.5/h-34 (T6), badge cancelled+green (T7), thumb icon/meta/progress/actions (T8), responsive card + list gap-2.5 (T9), page body padding pb-12 + wiring (T10), verification (T11). ✅ all spec sections mapped.

**Placeholder scan:** none.

**Type consistency:** `Task` fields used identically across mockData (T2), TaskCard/TaskList (T9), page (T10); `TaskStatus` incl. `cancelled` covered in Badge `Record` (T7), TaskActions `PRIMARY` (T8), StatsBar omits cancelled (4 stats, intended); `TaskType` Record in TaskThumb (T8) covers all 4; `onAction(id)` signature consistent TaskList→TaskCard→page. `TaskFilter` unchanged, still exported from Toolbar. Old `TaskListItem`/`thumbSrc`/`TaskMid`/`TaskRight` fully removed (T9) — mockData no longer imports `TaskListItem` (T2 imports `Task`).
