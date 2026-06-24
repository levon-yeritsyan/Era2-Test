# Era2 Chat + Status Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Rebuild the Chat screen per the Figma spec — model pill, mirrored bubbles, merged tabs+input, composer toolbar, and a task-fed StatusBar (desktop popover / mobile docked bar).

**Architecture:** New `ModelPill`; rewritten `ChatMessage`/`ChatArea`/`ComposerTabs`/`InputCard`/`StatusBar`; `StatusBarItem` removed. StatusBar derives its list from `MOCK_TASKS` and is collapsible (separate desktop/mobile blocks). Page owns tab/input/web/think state.

**Tech Stack:** Next.js 16, next-intl, next-themes, lucide-react, Tailwind v4, date-fns

## Global Constraints

- Веб/Думать = working toggles; modelPill/attach = visual; tabs + send work
- StatusBar list from MOCK_TASKS (processing + queued); collapse/expand interactive
- comments/JSDoc English; icons via lucide; no overflow at 320px; dark + light
- Commits handled by the user
- Verify: tsc, lint, build, Playwright

---

### Task 1: i18n + mockData

- [ ] **Step 1:** Replace `chat` block in `messages/ru.json`

```json
  "chat": {
    "text": "Текст",
    "image": "Изображения",
    "imageShort": "Изобр.",
    "video": "Видео",
    "audio": "Аудио",
    "placeholder": "Напишите сообщение...",
    "send": "Отправить",
    "attach": "Прикрепить файл",
    "web": "Веб",
    "think": "Думать",
    "model": "Выбрать модель",
    "statusTitle": "Генерации идут",
    "statusSummary": "{count} активны · {percent}%",
    "queued": "в очереди",
    "openQueue": "Открыть очередь",
    "toggleStatus": "Свернуть статус"
  }
```

- [ ] **Step 2:** In `lib/mockData.ts` — drop the StatusState import + MOCK_STATUS_ITEMS, update MOCK_MESSAGES

Change the imports line to:
```ts
import type { Task, ChatMessage } from "@/types";
```
Replace `MOCK_MESSAGES`:
```ts
/** Sample chat messages used to populate the Chat page. */
export const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "Придумай 5 идей для постов в Instagram о кофейне",
    createdAt: "2026-06-24T12:00:00",
  },
  {
    id: "m2",
    role: "assistant",
    content:
      "Конечно! Вот 5 идей для постов:\n1. Утренний ритуал — рецепт фирменного латте.\n2. Знакомство с бариста — короткое видео о команде.\n3. Сезонное меню — анонс тыквенного рафа.\n4. Отзывы гостей — карусель с цитатами.\n5. За кулисами — как обжаривают зёрна.",
    createdAt: "2026-06-24T12:00:20",
  },
];
```
Delete the entire `MOCK_STATUS_ITEMS` definition at the end of the file.

- [ ] **Step 3:** Verify — `npx tsc --noEmit` (StatusBar still references removed import — fixed in Task 5; expect errors until then).

---

### Task 2: ModelPill (new)

- [ ] **Step 1:** Create `components/chat/ModelPill.tsx`

```tsx
"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

/**
 * Centered model selector pill (visual). Shows the full label on desktop and a
 * compact one on mobile.
 *
 * @param className - Extra classes for the wrapper.
 */
export default function ModelPill({ className }: { className?: string }) {
  const t = useTranslations("chat");

  return (
    <button
      type="button"
      aria-label={t("model")}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-1.5 text-sm transition-colors hover:border-era-accent/40",
        className,
      )}
    >
      <span className="h-2 w-2 rounded-full bg-era-success" />
      <span className="hidden text-era-fg md:inline">ChatGPT</span>
      <span className="text-era-accent">GPT-5.2</span>
      <span className="hidden text-era-accent md:inline">· 6 cr</span>
      <ChevronDown size={16} strokeWidth={1.5} className="text-era-fg-mute" />
    </button>
  );
}
```

---

### Task 3: ChatMessage + ChatArea

- [ ] **Step 1:** Replace `components/chat/ChatMessage.tsx`

```tsx
import { cn } from "@/lib/utils/cn";
import { formatTime } from "@/lib/utils/date";

type ChatMessageProps = {
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

/**
 * Single chat message with mirrored bubbles: the user bubble uses a warm accent
 * fill with a right-side tail; the assistant bubble uses a bordered card with a
 * left-side tail.
 *
 * @param role - Message sender role.
 * @param content - Message text (newlines preserved).
 * @param createdAt - ISO timestamp; shown as HH:mm.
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
          "whitespace-pre-line px-4 py-3 text-base leading-[150%] text-era-fg",
          isUser
            ? "max-w-[85%] rounded-[18px_18px_6px_18px] bg-era-accent/15 md:max-w-[440px]"
            : "max-w-[90%] rounded-[18px_18px_18px_6px] border border-form-border bg-card md:max-w-[560px]",
        )}
      >
        {content}
      </div>
      <span className="mt-1 text-xs text-era-fg-low">
        {formatTime(createdAt)}
      </span>
    </div>
  );
}
```

- [ ] **Step 2:** Replace `components/chat/ChatArea.tsx`

```tsx
import ChatMessageItem from "@/components/chat/ChatMessage";
import ModelPill from "@/components/chat/ModelPill";
import type { ChatMessage } from "@/types";

type ChatAreaProps = {
  messages: ChatMessage[];
};

/**
 * Scrollable chat history: a centered model pill on top and a centered column
 * of messages.
 *
 * @param messages - The conversation messages, oldest first.
 */
export default function ChatArea({ messages }: ChatAreaProps) {
  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 md:px-6">
      <ModelPill className="mx-auto" />
      <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4">
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            role={message.role}
            content={message.content}
            createdAt={message.createdAt}
          />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3:** Verify — `npx tsc --noEmit && npm run lint` (StatusBar still broken until Task 5).

---

### Task 4: ComposerTabs + InputCard

- [ ] **Step 1:** Replace `components/chat/ComposerTabs.tsx`

```tsx
"use client";

import { Type, Image, Video, AudioLines, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import type { ComposerTab } from "@/types";

type ComposerTabsProps = {
  active: ComposerTab;
  onChange: (tab: ComposerTab) => void;
};

const TABS: { key: ComposerTab; icon: LucideIcon }[] = [
  { key: "text", icon: Type },
  { key: "image", icon: Image },
  { key: "video", icon: Video },
  { key: "audio", icon: AudioLines },
];

/**
 * Content-type tabs that visually dock into the input card below. The image tab
 * shows a shortened label on mobile.
 *
 * @param active - The currently active tab.
 * @param onChange - Handler invoked with the selected tab.
 */
export default function ComposerTabs({ active, onChange }: ComposerTabsProps) {
  const t = useTranslations("chat");

  return (
    <div className="flex items-end gap-1">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={cn(
              "flex h-10 items-center gap-1.5 rounded-t-[12px] border border-b-0 px-4 text-sm transition-colors",
              isActive
                ? "border-era-line bg-era-bg-1 font-medium text-era-accent"
                : "border-transparent text-era-fg-mute hover:text-era-fg",
            )}
          >
            <Icon size={16} strokeWidth={1.5} />
            {tab.key === "image" ? (
              <>
                <span className="md:hidden">{t("imageShort")}</span>
                <span className="hidden md:inline">{t("image")}</span>
              </>
            ) : (
              t(tab.key)
            )}
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2:** Replace `components/chat/InputCard.tsx`

```tsx
"use client";

import { ArrowUp, Paperclip } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";

type InputCardProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  web: boolean;
  onToggleWeb: () => void;
  think: boolean;
  onToggleThink: () => void;
};

/**
 * Composer input card with a textarea and a bottom toolbar (attach, model,
 * Веб/Думать toggles, send). On mobile only the model chip and send button show.
 */
export default function InputCard({
  value,
  onChange,
  onSubmit,
  web,
  onToggleWeb,
  think,
  onToggleThink,
}: InputCardProps) {
  const t = useTranslations("chat");

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSubmit();
    }
  };

  const toggleClass = (active: boolean) =>
    cn(
      "hidden h-8 items-center rounded-full px-3 text-sm transition-colors md:inline-flex",
      active
        ? "bg-era-accent-soft text-era-accent"
        : "text-era-fg-mute hover:text-era-fg",
    );

  return (
    <div className="flex flex-col gap-2.5 rounded-[0_22px_22px_22px] border border-era-line bg-era-bg-1 px-4 pb-3 pt-3.5">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={t("placeholder")}
        className="min-h-[64px] resize-none bg-transparent text-base leading-[150%] text-era-fg outline-none placeholder:text-era-fg-low"
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={t("attach")}
          className="hidden h-8 w-8 items-center justify-center rounded-full text-era-fg-mute transition-colors hover:bg-era-bg-2 hover:text-era-fg md:inline-flex"
        >
          <Paperclip size={18} strokeWidth={1.5} />
        </button>
        <span className="text-sm text-era-fg-mute">GPT-5.2 · 6 cr</span>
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
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUp size={16} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 3:** Verify — `npx tsc --noEmit && npm run lint` (StatusBar still broken until Task 5).

---

### Task 5: StatusBar rewrite + delete StatusBarItem

- [ ] **Step 1:** Replace `components/chat/StatusBar.tsx`

```tsx
"use client";

import { useState } from "react";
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
import { cn } from "@/lib/utils/cn";
import type { Task, TaskType } from "@/types";

const TYPE_ICONS: Record<TaskType, LucideIcon> = {
  image: Contrast,
  video: Play,
  text: MessageSquare,
  audio: Music,
};

type StatusBarProps = {
  tasks: Task[];
};

/**
 * Generation status indicator fed by the queue tasks. Desktop: a floating,
 * collapsible popover bottom-right. Mobile: a docked, full-width bar above the
 * composer that expands on tap.
 *
 * @param tasks - Tasks to derive active generations from.
 */
export default function StatusBar({ tasks }: StatusBarProps) {
  const t = useTranslations("chat");
  const router = useRouter();
  const [desktopExpanded, setDesktopExpanded] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState(false);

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

  if (generations.length === 0) return null;

  const summary = t("statusSummary", { count: generations.length, percent });
  const openQueue = () => router.push("/queue");

  const rows = (
    <div className="flex flex-col gap-2">
      {generations.map((generation) => {
        const Icon = TYPE_ICONS[generation.type];
        return (
          <div key={generation.id} className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-[#3B1A0A] to-[#1A1614] text-era-accent-hi">
              <Icon size={16} strokeWidth={1.5} />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-era-fg">
              {generation.title}
            </span>
            <span className="shrink-0 text-sm font-medium text-era-accent">
              {generation.status === "processing"
                ? `${generation.progress}%`
                : t("queued")}
            </span>
          </div>
        );
      })}
    </div>
  );

  const queueButton = (
    <button
      type="button"
      onClick={openQueue}
      className="flex items-center gap-1 text-sm font-medium text-era-accent"
    >
      {t("openQueue")} <ArrowRight size={16} strokeWidth={1.5} />
    </button>
  );

  return (
    <>
      {/* Desktop: floating popover */}
      <div className="hidden md:fixed md:bottom-6 md:right-6 md:z-30 md:flex md:w-[332px] md:flex-col md:gap-3 md:rounded-[18px] md:border md:border-era-accent/35 md:bg-era-bg-2 md:p-4 md:shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]">
        <button
          type="button"
          aria-label={t("toggleStatus")}
          onClick={() => setDesktopExpanded((value) => !value)}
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
            <span className="text-xs text-era-fg-mute">{summary}</span>
          </span>
          <ChevronDown
            size={18}
            strokeWidth={1.5}
            className={cn(
              "shrink-0 text-era-fg-mute transition-transform",
              !desktopExpanded && "rotate-180",
            )}
          />
        </button>
        {desktopExpanded ? (
          <>
            {rows}
            <div className="border-t border-form-border pt-3">{queueButton}</div>
          </>
        ) : null}
      </div>

      {/* Mobile: docked bar above composer */}
      <div className="mx-4 mb-2 flex flex-col gap-3 rounded-[14px] border border-era-accent/35 bg-era-bg-2 p-3 md:hidden">
        <button
          type="button"
          aria-label={t("toggleStatus")}
          onClick={() => setMobileExpanded((value) => !value)}
          className="flex items-center gap-2.5 text-left"
        >
          <Loader
            size={18}
            strokeWidth={1.5}
            className="shrink-0 animate-spin text-era-accent"
          />
          <span className="min-w-0 flex-1 truncate text-sm text-era-fg">
            {t("statusTitle")} · {percent}%
          </span>
          <ChevronDown
            size={18}
            strokeWidth={1.5}
            className={cn(
              "shrink-0 text-era-fg-mute transition-transform",
              mobileExpanded && "rotate-180",
            )}
          />
        </button>
        {mobileExpanded ? (
          <>
            {rows}
            {queueButton}
          </>
        ) : null}
      </div>
    </>
  );
}
```

- [ ] **Step 2:** Delete the obsolete item component

```bash
rm "components/chat/StatusBarItem.tsx"
```

- [ ] **Step 3:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 6: Chat page assembly

- [ ] **Step 1:** Replace `app/chat/page.tsx`

```tsx
"use client";

import { useState } from "react";
import Header from "@/components/layout/Header";
import ChatArea from "@/components/chat/ChatArea";
import ComposerTabs from "@/components/chat/ComposerTabs";
import InputCard from "@/components/chat/InputCard";
import StatusBar from "@/components/chat/StatusBar";
import type { ComposerTab } from "@/types";
import { MOCK_MESSAGES, MOCK_TASKS } from "@/lib/mockData";

/**
 * Chat page — model pill, message history, a task-fed status indicator, and a
 * tabbed composer with a toolbar.
 */
export default function ChatPage() {
  const [tab, setTab] = useState<ComposerTab>("text");
  const [input, setInput] = useState("");
  const [web, setWeb] = useState(false);
  const [think, setThink] = useState(false);

  const handleSubmit = () => setInput("");

  return (
    <main className="relative flex h-screen flex-col bg-era-bg">
      <Header />
      <ChatArea messages={MOCK_MESSAGES} />
      <StatusBar tasks={MOCK_TASKS} />
      <section className="flex flex-col items-center px-4 pb-4 pt-1 md:px-6">
        <div className="flex w-full max-w-[780px] flex-col gap-2">
          <ComposerTabs active={tab} onChange={setTab} />
          <InputCard
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            web={web}
            onToggleWeb={() => setWeb((value) => !value)}
            think={think}
            onToggleThink={() => setThink((value) => !value)}
          />
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 2:** Verify — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`.

---

### Task 7: Final verification (Playwright)

- [ ] **Step 1:** Desktop `/chat`: model pill «● ChatGPT GPT-5.2 · 6 cr ▾» centered; user bubble right (accent), assistant bubble left (card) with numbered list; tabs row with active «Текст» merged into input; toolbar shows 📎 / GPT-5.2 · 6 cr / Веб / Думать / send; Веб/Думать toggle highlight on click.
- [ ] **Step 2:** Desktop StatusBar popover bottom-right: «Генерации идут · N активны · X%», list of generations with %, «Открыть очередь →» navigates to /queue; ▾ collapses the list.
- [ ] **Step 3:** Mobile (390): «.ai» hidden, search icon, model pill «GPT-5.2», composer toolbar shows only model + send; StatusBar is a docked bar above composer, tap expands the list. 320px no overflow. Dark + light readable.

---

## Self-Review

**Spec coverage:** ModelPill (T2), bubbles + ChatArea (T3), tabs+toolbar (T4), StatusBar from tasks + collapse (T5), page assembly + toggles (T6), i18n + mock (T1), verification (T7). ✅

**Placeholder scan:** none (modelPill/attach intentionally visual).

**Type consistency:** `StatusBar` takes `tasks: Task[]`; page passes `MOCK_TASKS`. `TaskType` map covers all 4. `ComposerTab` reused. `InputCard` web/think handlers `() => void`. `MOCK_STATUS_ITEMS` + `StatusBarItem` + `StatusState` fully removed (T1/T5); no remaining importers. `chat.chars` key dropped (InputCard no longer uses it).
