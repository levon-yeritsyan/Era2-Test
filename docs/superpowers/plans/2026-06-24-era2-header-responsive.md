# Era2 Header Redesign + Responsive (320px) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Redesign the shared Header (logo, search, theme toggle, avatar; no nav) and make the front responsive from 320px — Queue restructures per the adaptive spec, Chat stays non-breaking.

**Architecture:** New focused Header subcomponents + next-themes provider. Responsive via Tailwind `md:`/`lg:` with fluid mobile sizing. Search state owned by Header, surfaced to Queue via `onSearchChange`.

**Tech Stack:** Next.js 16, next-themes 0.4, next-intl, lucide-react, Tailwind v4

## Global Constraints

- All comments/JSDoc in English; icons via `lucide-react`; no inline styles
- No fixed widths > 320px on mobile; no horizontal scroll at 320px
- Commits handled by the user — do NOT commit
- Verify per task: `npx tsc --noEmit` + `npm run lint`

---

### Task 1: Theme provider + i18n keys + next-themes install

**Files:**
- Install: `next-themes`
- Create: `components/providers/ThemeProvider.tsx`
- Modify: `app/layout.tsx`, `messages/ru.json`

- [ ] **Step 1:** `npm install next-themes`

- [ ] **Step 2:** Create `components/providers/ThemeProvider.tsx`

```tsx
"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Wraps the app with next-themes, defaulting to the dark Era2 theme and
 * persisting the user's choice via a class on the html element.
 *
 * @param children - The application subtree.
 */
export default function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
    >
      {children}
    </NextThemesProvider>
  );
}
```

- [ ] **Step 3:** Update `app/layout.tsx` — add `suppressHydrationWarning`, nest ThemeProvider

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import ThemeProvider from "@/components/providers/ThemeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Era2",
  description: "Test assignment — Queue and Chat+Status screens",
};

/**
 * Root layout wrapping all pages with Era2 fonts, base body styles, the
 * next-intl provider, and the theme provider.
 *
 * @param children - The page content rendered inside the layout.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const messages = await getMessages();

  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-era-bg text-era-fg font-sans">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider>{children}</ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 4:** Update `nav` block in `messages/ru.json`

```json
  "nav": {
    "queue": "Очередь",
    "chat": "Чат",
    "searchPlaceholder": "Поиск моделей",
    "toggleTheme": "Переключить тему",
    "account": "Аккаунт"
  },
```

- [ ] **Step 5:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 2: Header subcomponents (Logo, SearchBar, ThemeToggle, UserAvatar)

**Files:**
- Create: `components/layout/Logo.tsx`, `components/layout/SearchBar.tsx`, `components/layout/ThemeToggle.tsx`, `components/layout/UserAvatar.tsx`

**Interfaces:**
- Produces: `Logo`, `SearchBar` (`value: string`, `onChange: (v: string) => void`, `className?`), `ThemeToggle` (`className?`), `UserAvatar` (`className?`)

- [ ] **Step 1:** Create `components/layout/Logo.tsx`

```tsx
import { cn } from "@/lib/utils/cn";

/**
 * Era2 wordmark: gradient "E" square, "era2", and ".ai" (hidden on mobile).
 *
 * @param className - Extra classes for the wrapper.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-era-accent to-era-accent-2 font-bold text-white">
        E
      </span>
      <span className="font-semibold text-era-fg">era2</span>
      <span className="hidden font-mono text-xs text-era-fg-mute md:inline">
        .ai
      </span>
    </div>
  );
}
```

- [ ] **Step 2:** Create `components/layout/SearchBar.tsx`

```tsx
"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

type SearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
};

/**
 * Pill-shaped search input with a leading Search icon.
 *
 * @param value - Current search query.
 * @param onChange - Handler invoked with the new query.
 * @param className - Extra classes for the wrapper (width, margins).
 */
export default function SearchBar({ value, onChange, className }: SearchBarProps) {
  const t = useTranslations("nav");

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-2",
        className,
      )}
    >
      <Search size={16} strokeWidth={1.5} className="shrink-0 text-era-fg-mute" />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("searchPlaceholder")}
        className="min-w-0 flex-1 bg-transparent text-sm text-era-fg outline-none placeholder:text-era-fg-low"
      />
    </div>
  );
}
```

- [ ] **Step 3:** Create `components/layout/ThemeToggle.tsx`

```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Round button toggling between the dark and light theme via next-themes.
 *
 * @param className - Extra classes for the button.
 */
export default function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={t("toggleTheme")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full border border-era-line bg-era-bg-1 text-era-fg-mute transition-colors hover:text-era-fg",
        className,
      )}
    >
      {mounted && !isDark ? (
        <Sun size={18} strokeWidth={1.5} />
      ) : (
        <Moon size={18} strokeWidth={1.5} />
      )}
    </button>
  );
}
```

- [ ] **Step 4:** Create `components/layout/UserAvatar.tsx`

```tsx
"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

/**
 * Round account avatar button showing a single initial.
 *
 * @param className - Extra classes for the button.
 */
export default function UserAvatar({ className }: { className?: string }) {
  const t = useTranslations("nav");

  return (
    <button
      type="button"
      aria-label={t("account")}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-700 text-sm font-medium text-white",
        className,
      )}
    >
      A
    </button>
  );
}
```

- [ ] **Step 5:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 3: Header assembly (redesign, remove nav)

**Files:**
- Modify: `components/layout/Header.tsx`

**Interfaces:**
- Consumes: Logo, SearchBar, ThemeToggle, UserAvatar
- Produces: `Header` with `onSearchChange?: (value: string) => void`

- [ ] **Step 1:** Replace `components/layout/Header.tsx`

```tsx
"use client";

import { useState } from "react";
import Logo from "@/components/layout/Logo";
import SearchBar from "@/components/layout/SearchBar";
import ThemeToggle from "@/components/layout/ThemeToggle";
import UserAvatar from "@/components/layout/UserAvatar";

type HeaderProps = {
  onSearchChange?: (value: string) => void;
};

/**
 * Shared top bar: logo, search, theme toggle, and account avatar.
 * Owns the search query and surfaces changes via `onSearchChange`.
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
        className="ml-auto w-full min-w-0 max-w-[200px] sm:max-w-[240px] md:max-w-[280px]"
      />
      <ThemeToggle className="shrink-0" />
      <UserAvatar className="shrink-0" />
    </header>
  );
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 4: Queue page responsive + wire search

**Files:**
- Modify: `app/queue/page.tsx`

**Interfaces:**
- Consumes: `Header` (`onSearchChange`), existing Queue components
- Adds: title search filter combined with status filter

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
 * Queue page — task generation queue with stats, filters, search, and a task list.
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

  const handleDelete = (id: string) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  const handleClearDone = () =>
    setTasks((prev) => prev.filter((t) => t.status !== "done"));

  return (
    <main className="flex flex-1 flex-col bg-era-bg">
      <Header onSearchChange={setSearch} />
      <section className="mx-auto flex w-full max-w-[1248px] flex-col gap-5 px-4 py-6 md:gap-6 md:px-8 md:py-10 lg:px-16">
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

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 5: Queue components responsive (TitleRow, StatsBar, Toolbar)

**Files:**
- Modify: `components/queue/TitleRow.tsx`, `components/queue/StatsBar.tsx`, `components/queue/Toolbar.tsx`

- [ ] **Step 1:** TitleRow — vertical on mobile

Change the wrapper line in `components/queue/TitleRow.tsx`:

```tsx
    <div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
```

(rest of the file unchanged)

- [ ] **Step 2:** StatsBar — 2×2 grid on mobile

Change the container line in `components/queue/StatsBar.tsx` from `<div className="flex gap-3">` to:

```tsx
    <div className="grid grid-cols-2 gap-2.5 md:flex md:gap-3">
```

And each card wrapper — change `flex flex-1 flex-col ...` to `flex flex-col ... md:flex-1`:

```tsx
          className="flex flex-col gap-1 rounded-task border border-era-line bg-era-bg-1 p-4 md:flex-1"
```

- [ ] **Step 3:** Toolbar — horizontal scroll on mobile

Change the container line in `components/queue/Toolbar.tsx` to:

```tsx
    <div className="flex gap-2 overflow-x-auto md:gap-3">
```

And make each pill not shrink (so the row scrolls instead of squashing) — change each `<button>` className to start with `shrink-0`:

```tsx
          className={cn(
            "shrink-0 rounded-full px-3 py-1 text-sm transition-colors",
            activeFilter === key
              ? "border border-era-accent/35 bg-era-accent-soft text-era-accent-2"
              : "text-era-fg-mute hover:text-era-fg",
          )}
```

- [ ] **Step 4:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 6: TaskCard + TaskRight responsive layout switch

**Files:**
- Modify: `components/queue/TaskCard.tsx`, `components/queue/TaskRight.tsx`

- [ ] **Step 1:** Replace the wrapper in `components/queue/TaskCard.tsx`

```tsx
  return (
    <div className="flex flex-col gap-3 rounded-task border border-era-accent/35 bg-card p-3.5 md:flex-row md:items-center md:gap-4 md:px-4 md:py-[14px]">
      <div className="flex items-center gap-3 md:contents">
        <TaskThumb src={thumbSrc} alt={title} />
        <TaskMid title={title} meta={meta} />
      </div>
      <TaskRight status={status} onDelete={() => onDelete?.(id)} />
    </div>
  );
```

- [ ] **Step 2:** Update the wrapper in `components/queue/TaskRight.tsx`

Change the root `<div>` className to:

```tsx
    <div className="flex w-full shrink-0 items-center justify-between gap-3 md:w-auto md:justify-start">
```

(rest unchanged)

- [ ] **Step 3:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 7: Chat non-breaking at 320px

**Files:**
- Modify: `app/chat/page.tsx`, `components/chat/ChatArea.tsx`, `components/chat/StatusBar.tsx`

- [ ] **Step 1:** Update `components/chat/ChatArea.tsx` — responsive padding

Change `px-6` to `px-4 md:px-6` in the container:

```tsx
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 md:px-6">
```

- [ ] **Step 2:** Update `components/chat/StatusBar.tsx` — fluid width

Change the widget `<div>` className `w-[332px]` to `w-[calc(100vw-2rem)] max-w-[332px]`:

```tsx
    <div className="flex w-[calc(100vw-2rem)] max-w-[332px] flex-col gap-3 rounded-status border border-era-accent/35 bg-era-bg-2 p-4 shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]">
```

- [ ] **Step 3:** Replace `app/chat/page.tsx` — Header without nav, responsive paddings, StatusBar position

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
      <Header />
      <ChatArea messages={MOCK_MESSAGES} />
      <section className="flex flex-col items-center px-4 pb-4 pt-1 md:px-6">
        <div className="flex w-full max-w-[780px] flex-col gap-2">
          <ComposerTabs active={tab} onChange={setTab} />
          <InputCard value={input} onChange={setInput} onSubmit={handleSubmit} />
        </div>
      </section>
      <div className="pointer-events-none absolute bottom-44 right-4 sm:bottom-52 sm:right-6">
        <div className="pointer-events-auto">
          <StatusBar items={MOCK_STATUS_ITEMS} visible />
        </div>
      </div>
    </main>
  );
}
```

- [ ] **Step 4:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 8: Final verification

- [ ] **Step 1:** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`
Expected: all pass, routes `/`, `/queue`, `/chat` built.

- [ ] **Step 2:** Manual check at widths 320 / 390 / 768 / 1440 (dev server):
- No horizontal scrollbar at 320px on either page
- Header: logo + search (shrinks) + theme + avatar fit; `.ai` hidden < md
- Queue: stats 2×2 on mobile → row on desktop; chips scroll on mobile; task cards vertical on mobile → horizontal on desktop
- Theme toggle: icon swaps Moon↔Sun, persists across reload
- Chat: StatusBar inside viewport; composer full width

---

## Self-Review

**Spec coverage:**
- ✅ Header redesign (Logo/SearchBar/ThemeToggle/UserAvatar) — Tasks 2-3
- ✅ next-themes provider + working toggle — Task 1, 2
- ✅ Search wired on Queue, inert on Chat — Tasks 3, 4, 7
- ✅ Queue responsive per adaptive spec — Tasks 4-6
- ✅ Chat non-breaking at 320 — Task 7
- ✅ i18n keys added — Task 1
- ✅ Final verification incl. build + manual widths — Task 8

**Placeholder scan:** none.

**Type consistency:**
- `Header` prop changes `activeRoute` → `onSearchChange?`; both consumers updated (Queue Task 4, Chat Task 7) ✓
- `SearchBar` props (`value`, `onChange`, `className`) consistent between Task 2 def and Task 3 use ✓
- `TaskFilter` unchanged; Queue still imports it ✓
- `cn` imported from `@/lib/utils/cn` (post-refactor path) in all new files ✓
