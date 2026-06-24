# Era2 Functional Chat Send Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Make the chat composer actually send: append the user's message, persist to sessionStorage, show an auto-reply, and auto-scroll. (Model dropdown off-screen fix already applied.)

**Architecture:** Lift chat messages into Chat page state (seeded from MOCK_MESSAGES, hydrated from sessionStorage on mount). `handleSubmit` appends the user message + a delayed assistant auto-reply and persists. ChatArea becomes a client component that auto-scrolls to the newest message.

**Tech Stack:** Next.js 16, next-intl, date-fns, sessionStorage

## Global Constraints

- Persistence: `sessionStorage` key `era2-chat-messages` (survives reload within the session)
- Auto-reply: «Принял ваш запрос ✦ Поставил задачу в очередь генерации — следить за прогрессом можно в индикаторе статуса или на странице «Очередь».»
- comments/JSDoc English; no overflow at 320px; dark + light
- Commits handled by the user; verify tsc/lint/build/Playwright

## File Map

| File | Action |
|------|--------|
| `messages/ru.json` | add `chat.autoReply` |
| `app/chat/page.tsx` | messages state + sessionStorage load/persist + handleSubmit |
| `components/chat/ChatArea.tsx` | `"use client"` + auto-scroll to newest |

---

### Task 1: i18n auto-reply

- [ ] **Step 1:** Add to the `chat` block in `messages/ru.json` (after `generating`)

```json
    ,
    "autoReply": "Принял ваш запрос ✦ Поставил задачу в очередь генерации — следить за прогрессом можно в индикаторе статуса или на странице «Очередь»."
```
(Append after the `generating` object — mind the comma.)

---

### Task 2: ChatArea auto-scroll

**Files:** `components/chat/ChatArea.tsx`

- [ ] **Step 1:** Replace `ChatArea.tsx`

```tsx
"use client";

import { useEffect, useRef } from "react";
import ChatMessageItem from "@/components/chat/ChatMessage";
import ModelSelect from "@/components/chat/ModelSelect";
import type { ChatMessage } from "@/types";

type ChatAreaProps = {
  messages: ChatMessage[];
  modelId: string;
  onModelChange: (id: string) => void;
};

/**
 * Scrollable chat history: a centered model selector on top and a centered
 * column of messages. Auto-scrolls to the newest message.
 *
 * @param messages - The conversation messages, oldest first.
 * @param modelId - Selected model id.
 * @param onModelChange - Invoked when the model changes.
 */
export default function ChatArea({
  messages,
  modelId,
  onModelChange,
}: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 md:px-6">
      <ModelSelect
        value={modelId}
        onChange={onModelChange}
        variant="pill"
        direction="down"
        className="mx-auto"
      />
      <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4">
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            role={message.role}
            content={message.content}
            createdAt={message.createdAt}
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
```

---

### Task 3: Chat page — state + send + persistence

**Files:** `app/chat/page.tsx`

- [ ] **Step 1:** Replace `app/chat/page.tsx`

```tsx
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Header from "@/components/layout/Header";
import ChatArea from "@/components/chat/ChatArea";
import ComposerTabs from "@/components/chat/ComposerTabs";
import InputCard from "@/components/chat/InputCard";
import StatusBar from "@/components/chat/StatusBar";
import type { ChatMessage, ComposerTab } from "@/types";
import { MOCK_MESSAGES, MOCK_TASKS, MOCK_MODELS } from "@/lib/mockData";

const STORAGE_KEY = "era2-chat-messages";

/**
 * Chat page — model selector, message history, a task-fed status indicator, and
 * a tabbed composer. Sending appends the message and a delayed auto-reply, both
 * persisted to sessionStorage for the session.
 */
export default function ChatPage() {
  const t = useTranslations("chat");

  const [tab, setTab] = useState<ComposerTab>("text");
  const [input, setInput] = useState("");
  const [modelId, setModelId] = useState(MOCK_MODELS[0].id);
  const [web, setWeb] = useState(false);
  const [think, setThink] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);

  // Hydrate persisted messages after mount (keeps SSR output stable).
  useEffect(() => {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored) as ChatMessage[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate persisted chat after mount
      setMessages(parsed);
    } catch {
      // ignore malformed storage
    }
  }, []);

  const persist = (next: ChatMessage[]) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage may be unavailable; ignore
    }
  };

  const handleSubmit = () => {
    const text = input.trim();
    if (text.length === 0) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    const withUser = [...messages, userMessage];
    setMessages(withUser);
    persist(withUser);
    setInput("");

    window.setTimeout(() => {
      const reply: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: t("autoReply"),
        createdAt: new Date().toISOString(),
      };
      const withReply = [...withUser, reply];
      setMessages(withReply);
      persist(withReply);
    }, 500);
  };

  return (
    <main className="relative flex h-screen flex-col bg-era-bg">
      <Header />
      <ChatArea
        messages={messages}
        modelId={modelId}
        onModelChange={setModelId}
      />
      <StatusBar tasks={MOCK_TASKS} />
      <section className="flex flex-col items-center px-4 pb-4 pt-1 md:px-6">
        <div className="flex w-full max-w-[780px] flex-col gap-2">
          <ComposerTabs active={tab} onChange={setTab} />
          <InputCard
            value={input}
            onChange={setInput}
            onSubmit={handleSubmit}
            modelId={modelId}
            onModelChange={setModelId}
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

- [ ] **Step 2:** Verify — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`. If lint flags the `eslint-disable` as unused, remove that comment; if it flags `set-state-in-effect`, keep it.

---

### Task 4: Final verification (Playwright)

- [ ] **Step 1:** `/chat`: type a message, click send → user bubble appears, input clears, ~0.5s later an assistant auto-reply appears; chat scrolls to bottom.
- [ ] **Step 2:** Reload page → the sent messages persist (sessionStorage).
- [ ] **Step 3:** Mobile 390: model chip dropdown opens upward and stays within the viewport (no off-screen). 320 no overflow.

---

## Self-Review

**Coverage:** auto-reply i18n (T1), auto-scroll (T2), state+send+persist (T3), dropdown fix (already applied), verification (T4). ✅

**Placeholder scan:** none.

**Type consistency:** `messages: ChatMessage[]` threaded page → ChatArea; `ChatMessage` shape (id/role/content/createdAt) used for new messages; `crypto.randomUUID()` → string id; `new Date().toISOString()` → createdAt formatted by `formatTime`. ChatArea now client (`"use client"`) for the scroll effect. STORAGE_KEY constant shared in page only.
