# Era2 UI Components Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build all Era2 UI components for the Queue and Chat+Status pages, matching exact Figma specs.

**Architecture:** Server Components by default, `'use client'` only for interactive components. Primitives (`Badge`, `Button`) first, then layout (`Header`), then Queue components, then Chat components, finally page assembly with mock data.

**Tech Stack:** Next.js 16 (App Router), TypeScript strict, Tailwind CSS v4, Geist font

## Global Constraints

- All code comments and JSDoc: English only
- No `any`, no inline `style={{}}` — Tailwind classes only (Era2 tokens from `app/globals.css`)
- Breakpoints: base = mobile, `md:` = 768px, `lg:` = 1440px
- JSDoc required on every exported component and function
- Reuse types from `types/index.ts` (`Task`, `TaskStatus`, `ChatMessage`, `ComposerTab`)
- Reuse `cn()` from `lib/utils.ts` for conditional classes
- **Commits are handled by the user — do NOT run git commit**

## Verification Method

This project has no unit test framework (visual UI work). Each task is verified by:
1. `npx tsc --noEmit` → no type errors
2. `npm run lint` → no lint errors
3. Dev server compiles the route without errors (`/queue` or `/chat`)

---

## File Map

| File | Type | Responsibility |
|------|------|----------------|
| `components/ui/Badge.tsx` | Server | Status label with color + dot |
| `components/ui/Button.tsx` | Server | primary/ghost button |
| `components/layout/Header.tsx` | Server | Shared top nav |
| `components/queue/TitleRow.tsx` | Server | Page title + clear button |
| `components/queue/StatsBar.tsx` | Server | 4 stat counters |
| `components/queue/Toolbar.tsx` | Client | Filter pills |
| `components/queue/TaskThumb.tsx` | Server | 56×56 gradient thumb |
| `components/queue/TaskMid.tsx` | Server | Title + meta column |
| `components/queue/TaskRight.tsx` | Server | Badge + delete |
| `components/queue/TaskCard.tsx` | Server | Assembled task row |
| `components/queue/TaskList.tsx` | Server | List of TaskCard |
| `components/chat/ChatMessage.tsx` | Server | Message bubble |
| `components/chat/ChatArea.tsx` | Server | Message history |
| `components/chat/ComposerTabs.tsx` | Client | Text/Image/Video/Audio tabs |
| `components/chat/InputCard.tsx` | Client | Textarea + send |
| `components/chat/StatusBarItem.tsx` | Server | One status row |
| `components/chat/StatusBar.tsx` | Server | Floating status widget |
| `lib/mockData.ts` | — | Mock tasks + messages |

---

### Task 1: Badge primitive

**Files:**
- Create: `components/ui/Badge.tsx`

**Interfaces:**
- Consumes: `TaskStatus` from `@/types`
- Produces: `Badge` (default export), `BadgeProps`

- [ ] **Step 1: Create `components/ui/Badge.tsx`**

```tsx
import type { TaskStatus } from "@/types";
import { cn } from "@/lib/utils";

type BadgeProps = {
  status: TaskStatus;
};

const STATUS_STYLES: Record<TaskStatus, string> = {
  queued: "bg-era-bg-2 text-era-fg-mute border-era-line",
  processing: "bg-era-accent-soft text-era-accent-2 border-era-accent/35",
  done: "bg-era-bg-2 text-era-fg-dim border-era-line",
  error: "bg-[#2A0A0A] text-destructive border-destructive/35",
};

const STATUS_LABELS: Record<TaskStatus, string> = {
  queued: "Queued",
  processing: "Processing",
  done: "Done",
  error: "Error",
};

/**
 * Displays a task status as a color-coded pill with a leading dot.
 *
 * @param status - The task status to render.
 */
export default function Badge({ status }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5",
        "font-mono text-sm font-medium",
        STATUS_STYLES[status],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </span>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 2: Button primitive

**Files:**
- Create: `components/ui/Button.tsx`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils`
- Produces: `Button` (default export), `ButtonProps`

- [ ] **Step 1: Create `components/ui/Button.tsx`**

```tsx
import { cn } from "@/lib/utils";

type ButtonProps = {
  variant?: "primary" | "ghost";
  size?: "sm" | "md";
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

const VARIANT_STYLES = {
  primary: "bg-primary text-white hover:bg-primary/90",
  ghost:
    "bg-transparent text-era-fg-dim border border-era-line hover:bg-era-bg-2 hover:text-era-fg",
} as const;

const SIZE_STYLES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-base",
} as const;

/**
 * Reusable button with primary and ghost variants.
 *
 * @param variant - Visual style. Defaults to "primary".
 * @param size - Padding/text size. Defaults to "md".
 * @param children - Button content.
 * @param onClick - Click handler.
 * @param disabled - Whether the button is disabled.
 * @param className - Extra classes appended to the base styles.
 */
export default function Button({
  variant = "primary",
  size = "md",
  children,
  onClick,
  disabled = false,
  className,
}: ButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center gap-2 rounded-full font-medium transition-colors",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        disabled && "cursor-not-allowed opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 3: Header layout

**Files:**
- Create: `components/layout/Header.tsx`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils`, `Link` from `next/link`
- Produces: `Header` (default export), `HeaderProps`

- [ ] **Step 1: Create `components/layout/Header.tsx`**

```tsx
import Link from "next/link";
import { cn } from "@/lib/utils";

type HeaderProps = {
  activeRoute: "queue" | "chat";
};

const NAV_ITEMS = [
  { href: "/queue", label: "Queue", route: "queue" as const },
  { href: "/chat", label: "Chat", route: "chat" as const },
];

/**
 * Shared top navigation bar for Queue and Chat pages.
 *
 * @param activeRoute - The currently active route, highlighted in the nav.
 */
export default function Header({ activeRoute }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-form-border bg-era-bg px-6">
      <span className="font-mono text-base font-semibold text-era-fg">
        ERA<span className="text-era-accent">2</span>
      </span>
      <nav className="flex items-center gap-6">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.route}
            href={item.href}
            className={cn(
              "text-sm transition-colors",
              activeRoute === item.route
                ? "font-medium text-era-accent"
                : "text-era-fg-mute hover:text-era-fg",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 4: TitleRow (Queue)

**Files:**
- Create: `components/queue/TitleRow.tsx`

**Interfaces:**
- Consumes: `Button` from `@/components/ui/Button`
- Produces: `TitleRow` (default export), `TitleRowProps`

- [ ] **Step 1: Create `components/queue/TitleRow.tsx`**

```tsx
import Button from "@/components/ui/Button";

type TitleRowProps = {
  onClearDone?: () => void;
};

/**
 * Queue page heading row with the page title and a "Clear done" action.
 *
 * @param onClearDone - Handler invoked when the clear button is clicked.
 */
export default function TitleRow({ onClearDone }: TitleRowProps) {
  return (
    <div className="flex items-center justify-between">
      <h1 className="text-[48px] font-semibold leading-[102%] tracking-[-0.03em] text-era-fg lg:text-[72px] lg:leading-[98%] lg:tracking-[-0.035em]">
        Queue
      </h1>
      <Button variant="ghost" size="sm" onClick={onClearDone}>
        Clear done
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 5: StatsBar (Queue)

**Files:**
- Create: `components/queue/StatsBar.tsx`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils`
- Produces: `StatsBar` (default export), `StatsBarProps`

- [ ] **Step 1: Create `components/queue/StatsBar.tsx`**

```tsx
import { cn } from "@/lib/utils";

type StatsBarProps = {
  queued: number;
  processing: number;
  done: number;
  error: number;
};

/**
 * Horizontal row of four task counters: queued, processing, done, error.
 *
 * @param queued - Number of queued tasks.
 * @param processing - Number of processing tasks.
 * @param done - Number of completed tasks.
 * @param error - Number of failed tasks.
 */
export default function StatsBar({
  queued,
  processing,
  done,
  error,
}: StatsBarProps) {
  const stats = [
    { label: "Queued", value: queued, valueClass: "text-era-fg" },
    { label: "Processing", value: processing, valueClass: "text-era-accent-2" },
    { label: "Done", value: done, valueClass: "text-era-fg" },
    { label: "Error", value: error, valueClass: "text-destructive" },
  ];

  return (
    <div className="flex gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-1 flex-col gap-1 rounded-task border border-era-line bg-era-bg-1 p-4"
        >
          <span className="text-sm text-era-fg-mute">{stat.label}</span>
          <span
            className={cn(
              "text-[24px] font-semibold leading-[120%] tracking-[-0.015em]",
              stat.valueClass,
            )}
          >
            {stat.value}
          </span>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 6: Toolbar (Queue, client)

**Files:**
- Create: `components/queue/Toolbar.tsx`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils`
- Produces: `Toolbar` (default export), `ToolbarProps`, `TaskFilter` type

- [ ] **Step 1: Create `components/queue/Toolbar.tsx`**

```tsx
"use client";

import { cn } from "@/lib/utils";

type TaskFilter = "all" | "queued" | "processing" | "done" | "error";

type ToolbarProps = {
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
};

const FILTERS: { key: TaskFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "queued", label: "Queued" },
  { key: "processing", label: "Processing" },
  { key: "done", label: "Done" },
  { key: "error", label: "Error" },
];

/**
 * Filter pill row above the task list.
 *
 * @param activeFilter - The currently selected filter.
 * @param onFilterChange - Handler invoked with the new filter on click.
 */
export default function Toolbar({ activeFilter, onFilterChange }: ToolbarProps) {
  return (
    <div className="flex items-center gap-3">
      {FILTERS.map((filter) => (
        <button
          key={filter.key}
          type="button"
          onClick={() => onFilterChange(filter.key)}
          className={cn(
            "rounded-full px-3 py-1 text-sm transition-colors",
            activeFilter === filter.key
              ? "border border-era-accent/35 bg-era-accent-soft text-era-accent-2"
              : "text-era-fg-mute hover:text-era-fg",
          )}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export type { TaskFilter };
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 7: TaskThumb (Queue)

**Files:**
- Create: `components/queue/TaskThumb.tsx`

**Interfaces:**
- Consumes: `Image` from `next/image`
- Produces: `TaskThumb` (default export), `TaskThumbProps`

- [ ] **Step 1: Create `components/queue/TaskThumb.tsx`**

```tsx
import Image from "next/image";

type TaskThumbProps = {
  src?: string;
  alt: string;
};

/**
 * 56x56 task preview thumbnail. Renders an image when `src` is provided,
 * otherwise shows the Era2 gradient placeholder.
 *
 * @param src - Optional image source URL.
 * @param alt - Accessible description of the thumbnail.
 */
export default function TaskThumb({ src, alt }: TaskThumbProps) {
  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-thumb bg-gradient-to-br from-[#3B1A0A] to-[#1A1614]">
      {src ? (
        <Image
          src={src}
          alt={alt}
          width={56}
          height={56}
          className="h-full w-full object-cover"
        />
      ) : null}
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 8: TaskMid (Queue)

**Files:**
- Create: `components/queue/TaskMid.tsx`

**Interfaces:**
- Produces: `TaskMid` (default export), `TaskMidProps`

- [ ] **Step 1: Create `components/queue/TaskMid.tsx`**

```tsx
type TaskMidProps = {
  title: string;
  meta: string;
};

/**
 * Central column of a task card: title plus a metadata line.
 *
 * @param title - The task title.
 * @param meta - Secondary metadata text (e.g. timestamp and dimensions).
 */
export default function TaskMid({ title, meta }: TaskMidProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-[7px]">
      <span className="truncate text-base font-medium leading-[150%] text-era-fg">
        {title}
      </span>
      <span className="truncate text-sm leading-[145%] text-era-fg-mute">
        {meta}
      </span>
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 9: TaskRight (Queue)

**Files:**
- Create: `components/queue/TaskRight.tsx`

**Interfaces:**
- Consumes: `Badge` from `@/components/ui/Badge`, `TaskStatus` from `@/types`
- Produces: `TaskRight` (default export), `TaskRightProps`

- [ ] **Step 1: Create `components/queue/TaskRight.tsx`**

```tsx
import Badge from "@/components/ui/Badge";
import type { TaskStatus } from "@/types";

type TaskRightProps = {
  status: TaskStatus;
  onDelete?: () => void;
};

/**
 * Right column of a task card: a status badge and a delete action.
 *
 * @param status - The task status shown in the badge.
 * @param onDelete - Handler invoked when the delete button is clicked.
 */
export default function TaskRight({ status, onDelete }: TaskRightProps) {
  return (
    <div className="flex shrink-0 items-center gap-3">
      <Badge status={status} />
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete task"
        className="text-era-fg-low transition-colors hover:text-destructive"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M5 5l10 10M15 5L5 15" />
        </svg>
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 10: TaskCard (Queue)

**Files:**
- Create: `components/queue/TaskCard.tsx`

**Interfaces:**
- Consumes: `TaskThumb`, `TaskMid`, `TaskRight`, `TaskStatus` from `@/types`
- Produces: `TaskCard` (default export), `TaskCardProps`

- [ ] **Step 1: Create `components/queue/TaskCard.tsx`**

```tsx
import TaskThumb from "@/components/queue/TaskThumb";
import TaskMid from "@/components/queue/TaskMid";
import TaskRight from "@/components/queue/TaskRight";
import type { TaskStatus } from "@/types";

type TaskCardProps = {
  id: string;
  title: string;
  meta: string;
  status: TaskStatus;
  thumbSrc?: string;
  onDelete?: (id: string) => void;
};

/**
 * Single task row in the queue, assembling thumbnail, body, and actions.
 *
 * @param id - Unique task identifier.
 * @param title - Task title.
 * @param meta - Metadata line under the title.
 * @param status - Current task status.
 * @param thumbSrc - Optional thumbnail image source.
 * @param onDelete - Handler invoked with the task id on delete.
 */
export default function TaskCard({
  id,
  title,
  meta,
  status,
  thumbSrc,
  onDelete,
}: TaskCardProps) {
  return (
    <div className="flex w-full items-center gap-4 rounded-task border border-era-accent/35 bg-card px-4 py-[14px]">
      <TaskThumb src={thumbSrc} alt={title} />
      <TaskMid title={title} meta={meta} />
      <TaskRight status={status} onDelete={() => onDelete?.(id)} />
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 11: TaskList (Queue)

**Files:**
- Create: `components/queue/TaskList.tsx`

**Interfaces:**
- Consumes: `TaskCard`, `Task` from `@/types`
- Produces: `TaskList` (default export), `TaskListProps`

- [ ] **Step 1: Create `components/queue/TaskList.tsx`**

```tsx
import TaskCard from "@/components/queue/TaskCard";
import type { Task } from "@/types";

type TaskListItem = Task & { meta: string; thumbSrc?: string };

type TaskListProps = {
  tasks: TaskListItem[];
  onDelete?: (id: string) => void;
};

/**
 * Renders a vertical list of task cards.
 *
 * @param tasks - Tasks to render.
 * @param onDelete - Handler passed to each card, invoked with the task id.
 */
export default function TaskList({ tasks, onDelete }: TaskListProps) {
  return (
    <div className="flex flex-col gap-2">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          id={task.id}
          title={task.title}
          meta={task.meta}
          status={task.status}
          thumbSrc={task.thumbSrc}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

export type { TaskListItem };
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 12: ChatMessage (Chat)

**Files:**
- Create: `components/chat/ChatMessage.tsx`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils`
- Produces: `ChatMessage` (default export), `ChatMessageProps`

- [ ] **Step 1: Create `components/chat/ChatMessage.tsx`**

```tsx
import { cn } from "@/lib/utils";

type ChatMessageProps = {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

/**
 * Single chat message. User messages align right with a bubble; assistant
 * messages align left without a background.
 *
 * @param role - Message sender role.
 * @param content - Message text.
 * @param createdAt - Display timestamp.
 */
export default function ChatMessage({
  role,
  content,
  createdAt,
}: ChatMessageProps) {
  const isUser = role === "user";

  return (
    <div className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "text-base leading-[150%]",
          isUser
            ? "max-w-[60%] rounded-[18px_18px_4px_18px] bg-era-bg-2 px-4 py-3 text-era-fg"
            : "max-w-[70%] text-era-fg",
        )}
      >
        {content}
      </div>
      <span className="mt-1 text-xs text-era-fg-low">{createdAt}</span>
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 13: ChatArea (Chat)

**Files:**
- Create: `components/chat/ChatArea.tsx`

**Interfaces:**
- Consumes: `ChatMessage`, `ChatMessage` type from `@/types`
- Produces: `ChatArea` (default export), `ChatAreaProps`

- [ ] **Step 1: Create `components/chat/ChatArea.tsx`**

```tsx
import ChatMessageItem from "@/components/chat/ChatMessage";
import type { ChatMessage } from "@/types";

type ChatAreaProps = {
  messages: ChatMessage[];
};

/**
 * Scrollable chat history area rendering each message with 20px spacing.
 *
 * @param messages - The conversation messages, oldest first.
 */
export default function ChatArea({ messages }: ChatAreaProps) {
  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-4">
      {messages.map((message) => (
        <ChatMessageItem
          key={message.id}
          role={message.role}
          content={message.content}
          createdAt={message.createdAt}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 14: ComposerTabs (Chat, client)

**Files:**
- Create: `components/chat/ComposerTabs.tsx`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils`, `ComposerTab` from `@/types`
- Produces: `ComposerTabs` (default export), `ComposerTabsProps`

- [ ] **Step 1: Create `components/chat/ComposerTabs.tsx`**

```tsx
"use client";

import { cn } from "@/lib/utils";
import type { ComposerTab } from "@/types";

type ComposerTabsProps = {
  active: ComposerTab;
  onChange: (tab: ComposerTab) => void;
};

const TABS: { key: ComposerTab; label: string }[] = [
  { key: "text", label: "Text" },
  { key: "image", label: "Image" },
  { key: "video", label: "Video" },
  { key: "audio", label: "Audio" },
];

/**
 * Content-type tab switcher above the input card.
 *
 * @param active - The currently active tab.
 * @param onChange - Handler invoked with the selected tab.
 */
export default function ComposerTabs({ active, onChange }: ComposerTabsProps) {
  return (
    <div className="flex items-center gap-1">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={cn(
            "rounded-lg px-3 py-1.5 text-sm transition-colors",
            active === tab.key
              ? "border border-era-line bg-era-bg-2 font-medium text-era-fg"
              : "text-era-fg-mute hover:text-era-fg",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 15: InputCard (Chat, client)

**Files:**
- Create: `components/chat/InputCard.tsx`

**Interfaces:**
- Consumes: nothing external beyond React
- Produces: `InputCard` (default export), `InputCardProps`

- [ ] **Step 1: Create `components/chat/InputCard.tsx`**

```tsx
"use client";

type InputCardProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
};

/**
 * Composer input card with a textarea and a send button.
 *
 * @param value - Current textarea value.
 * @param onChange - Handler invoked with the new value on input.
 * @param onSubmit - Handler invoked when send is clicked or Enter is pressed.
 * @param placeholder - Optional placeholder text.
 * @param disabled - Whether the input and send button are disabled.
 */
export default function InputCard({
  value,
  onChange,
  onSubmit,
  placeholder = "Describe what you want to generate...",
  disabled = false,
}: InputCardProps) {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="flex flex-col gap-[10px] rounded-[0_22px_22px_22px] border border-era-line bg-era-bg-1 px-4 pb-3 pt-[14px]">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className="min-h-[72px] resize-none bg-transparent text-base leading-[150%] text-era-fg outline-none placeholder:text-era-fg-low"
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-era-fg-low">{value.length} chars</span>
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || value.trim().length === 0}
          aria-label="Send message"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8 13V3M8 3L4 7M8 3l4 4" />
          </svg>
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 16: StatusBarItem (Chat)

**Files:**
- Create: `components/chat/StatusBarItem.tsx`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils`
- Produces: `StatusBarItem` (default export), `StatusBarItemProps`, `StatusState` type

- [ ] **Step 1: Create `components/chat/StatusBarItem.tsx`**

```tsx
import { cn } from "@/lib/utils";

type StatusState = "generating" | "queued" | "done";

type StatusBarItemProps = {
  label: string;
  state: StatusState;
  value?: string;
};

const VALUE_STYLES: Record<StatusState, string> = {
  generating: "text-era-accent-2",
  queued: "text-era-fg-mute",
  done: "text-era-fg-dim",
};

/**
 * Single status row inside the floating StatusBar widget.
 *
 * @param label - Uppercase label describing the metric.
 * @param state - Current state, controlling value color and the pulse dot.
 * @param value - Optional value text shown under the label.
 */
export default function StatusBarItem({
  label,
  state,
  value,
}: StatusBarItemProps) {
  return (
    <div className="flex flex-col gap-[10px]">
      <span className="font-mono text-xs uppercase tracking-wide text-era-fg-mute">
        {label}
      </span>
      <span
        className={cn(
          "flex items-center gap-2 text-sm font-medium",
          VALUE_STYLES[state],
        )}
      >
        {state === "generating" ? (
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
        ) : null}
        {value}
      </span>
    </div>
  );
}

export type { StatusState };
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 17: StatusBar (Chat)

**Files:**
- Create: `components/chat/StatusBar.tsx`

**Interfaces:**
- Consumes: `StatusBarItem`, `StatusState` from `@/components/chat/StatusBarItem`
- Produces: `StatusBar` (default export), `StatusBarProps`

- [ ] **Step 1: Create `components/chat/StatusBar.tsx`**

```tsx
import StatusBarItem, {
  type StatusState,
} from "@/components/chat/StatusBarItem";

type StatusBarProps = {
  items: { label: string; state: StatusState; value?: string }[];
  visible: boolean;
};

/**
 * Floating generation status widget shown above the composer.
 *
 * @param items - Status rows to render.
 * @param visible - When false, the widget is not rendered.
 */
export default function StatusBar({ items, visible }: StatusBarProps) {
  if (!visible) {
    return null;
  }

  return (
    <div className="flex w-[332px] flex-col gap-3 rounded-status border border-era-accent/35 bg-era-bg-2 p-4 shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]">
      {items.map((item) => (
        <StatusBarItem
          key={item.label}
          label={item.label}
          state={item.state}
          value={item.value}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 18: Mock data

**Files:**
- Create: `lib/mockData.ts`

**Interfaces:**
- Consumes: `TaskListItem` from `@/components/queue/TaskList`, `ChatMessage` from `@/types`
- Produces: `MOCK_TASKS`, `MOCK_MESSAGES`, `MOCK_STATUS_ITEMS`

- [ ] **Step 1: Create `lib/mockData.ts`**

```ts
import type { TaskListItem } from "@/components/queue/TaskList";
import type { ChatMessage } from "@/types";
import type { StatusState } from "@/components/chat/StatusBarItem";

/** Sample tasks used to populate the Queue page. */
export const MOCK_TASKS: TaskListItem[] = [
  {
    id: "1",
    title: "Cyberpunk city at night, neon reflections",
    meta: "2 min ago · 1024×1024",
    status: "processing",
    createdAt: "2026-06-24T12:00:00Z",
  },
  {
    id: "2",
    title: "Portrait of an astronaut, studio lighting",
    meta: "5 min ago · 768×1024",
    status: "queued",
    createdAt: "2026-06-24T11:57:00Z",
  },
  {
    id: "3",
    title: "Mountain landscape, golden hour",
    meta: "12 min ago · 1024×768",
    status: "done",
    createdAt: "2026-06-24T11:50:00Z",
  },
  {
    id: "4",
    title: "Abstract fluid gradient wallpaper",
    meta: "20 min ago · 1920×1080",
    status: "done",
    createdAt: "2026-06-24T11:42:00Z",
  },
  {
    id: "5",
    title: "Logo concept, minimalist geometric",
    meta: "35 min ago · 512×512",
    status: "error",
    createdAt: "2026-06-24T11:27:00Z",
  },
  {
    id: "6",
    title: "Product render, glass bottle on marble",
    meta: "1 hour ago · 1024×1024",
    status: "done",
    createdAt: "2026-06-24T11:02:00Z",
  },
];

/** Sample chat messages used to populate the Chat page. */
export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "Generate a cyberpunk city at night with neon reflections.",
    createdAt: "12:00",
    // role/content/createdAt match ChatMessage type
  },
  {
    id: "m2",
    role: "assistant",
    content: "Starting generation. I'll create 4 variations at 1024×1024.",
    createdAt: "12:00",
  },
  {
    id: "m3",
    role: "user",
    content: "Make the neon more orange-toned.",
    createdAt: "12:01",
  },
];

/** Sample status rows used by the floating StatusBar. */
export const MOCK_STATUS_ITEMS: {
  label: string;
  state: StatusState;
  value?: string;
}[] = [
  { label: "Status", state: "generating", value: "Generating" },
  { label: "Progress", state: "generating", value: "3 / 4 images" },
  { label: "Queue", state: "queued", value: "2 waiting" },
];
```

Note: `ChatMessage` type requires `id`, `role`, `content`, `createdAt`. The mock provides all four.

- [ ] **Step 2: Verify types + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: no errors.

---

### Task 19: Queue page assembly (client)

**Files:**
- Modify: `app/queue/page.tsx`

**Interfaces:**
- Consumes: `Header`, `TitleRow`, `StatsBar`, `Toolbar` + `TaskFilter`, `TaskList`, `MOCK_TASKS`

- [ ] **Step 1: Replace `app/queue/page.tsx`**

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
 * Queue page — task generation queue with stats, filters, and a task list.
 */
export default function QueuePage() {
  const [filter, setFilter] = useState<TaskFilter>("all");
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

  const visibleTasks = useMemo(
    () => (filter === "all" ? tasks : tasks.filter((t) => t.status === filter)),
    [tasks, filter],
  );

  const handleDelete = (id: string) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  const handleClearDone = () =>
    setTasks((prev) => prev.filter((t) => t.status !== "done"));

  return (
    <main className="flex flex-1 flex-col bg-era-bg">
      <Header activeRoute="queue" />
      <section className="mx-auto flex w-full max-w-[1248px] flex-col gap-12 px-6 py-12 lg:px-16">
        <TitleRow onClearDone={handleClearDone} />
        <StatsBar
          queued={stats.queued}
          processing={stats.processing}
          done={stats.done}
          error={stats.error}
        />
        <Toolbar activeFilter={filter} onFilterChange={setFilter} />
        <TaskList tasks={visibleTasks} onDelete={handleDelete} />
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Verify the route compiles**

Run: `npx tsc --noEmit && npm run lint`
Then load `http://localhost:3002/queue` (dev server running) — page renders the queue with 6 tasks, filters work, delete works.
Expected: no errors, interactive page.

---

### Task 20: Chat page assembly (client)

**Files:**
- Modify: `app/chat/page.tsx`

**Interfaces:**
- Consumes: `Header`, `ChatArea`, `ComposerTabs`, `InputCard`, `StatusBar`, `ComposerTab` from `@/types`, `MOCK_MESSAGES`, `MOCK_STATUS_ITEMS`

- [ ] **Step 1: Replace `app/chat/page.tsx`**

```tsx
"use client";

import { useState } from "react";
import Header from "@/components/layout/Header";
import ChatArea from "@/components/chat/ChatArea";
import ComposerTabs from "@/components/chat/ComposerTabs";
import InputCard from "@/components/chat/InputCard";
import StatusBar from "@/components/chat/StatusBar";
import type { ComposerTab } from "@/types";
import { MOCK_MESSAGES, MOCK_STATUS_ITEMS } from "@/lib/mockData";

/**
 * Chat page — message history, composer with tabs, and a floating status bar.
 */
export default function ChatPage() {
  const [tab, setTab] = useState<ComposerTab>("text");
  const [input, setInput] = useState("");

  const handleSubmit = () => {
    setInput("");
  };

  return (
    <main className="relative flex h-screen flex-col bg-era-bg">
      <Header activeRoute="chat" />
      <ChatArea messages={MOCK_MESSAGES} />
      <section className="flex flex-col items-center px-6 pb-4 pt-1">
        <div className="flex w-full max-w-[780px] flex-col gap-2">
          <ComposerTabs active={tab} onChange={setTab} />
          <InputCard value={input} onChange={setInput} onSubmit={handleSubmit} />
        </div>
      </section>
      <div className="pointer-events-none absolute bottom-52 right-6">
        <div className="pointer-events-auto">
          <StatusBar items={MOCK_STATUS_ITEMS} visible />
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Verify the route compiles**

Run: `npx tsc --noEmit && npm run lint`
Then load `http://localhost:3002/chat` — chat history shows, tabs switch, input accepts text, status bar floats.
Expected: no errors, interactive page.

---

## Self-Review

**Spec coverage:**
- ✅ Badge, Button (primitives)
- ✅ Header (layout)
- ✅ TitleRow, StatsBar, Toolbar, TaskThumb, TaskMid, TaskRight, TaskCard, TaskList (Queue)
- ✅ ChatMessage, ChatArea, ComposerTabs, InputCard, StatusBarItem, StatusBar (Chat)
- ✅ Page assembly for both routes with mock data
- ✅ All Figma exact values (radius, padding, colors, gradient, shadow) mapped to tokens/classes

**Placeholder scan:** No TBD/TODO. All steps contain complete code.

**Type consistency:**
- `TaskStatus` reused from `@/types` in Badge, TaskRight, TaskCard ✓
- `TaskFilter` defined in Toolbar (Task 6), consumed in Queue page (Task 19) ✓
- `TaskListItem` defined in TaskList (Task 11), consumed in mockData (Task 18) ✓
- `StatusState` defined in StatusBarItem (Task 16), consumed in StatusBar (Task 17) + mockData (Task 18) ✓
- `ComposerTab` reused from `@/types` in ComposerTabs (Task 14) + Chat page (Task 20) ✓
- `ChatMessage` type reused from `@/types` in ChatArea (Task 13) + mockData (Task 18) ✓
- Note: `ChatArea` imports the `ChatMessage` *type* from `@/types` and aliases the *component* import as `ChatMessageItem` to avoid a name clash ✓
