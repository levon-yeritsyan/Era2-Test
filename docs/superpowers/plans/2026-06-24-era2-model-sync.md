# Era2 Model Sync (shared selector) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans.

**Goal:** Make the top model pill and the composer model chip share one selected-model state and both act as selectors; fix the send icon to match the mockup.

**Architecture:** Generalize `ModelPill` into a controlled, reusable `ModelSelect` (`pill`/`chip` variants, `up`/`down` dropdown). Lift `modelId` state to the Chat page; pass it (and a setter) to ChatArea (pill) and InputCard (chip). Swap the send icon to `SendHorizontal`.

**Tech Stack:** Next.js 16, next-intl, lucide-react, Tailwind v4

## Global Constraints

- Single source of truth for the selected model (Chat page state); both triggers reflect + change it
- comments/JSDoc English; icons via lucide; no overflow at 320px; dark + light
- Commits handled by the user; verify tsc/lint/build/Playwright

## File Map

| File | Action |
|------|--------|
| `components/chat/ModelSelect.tsx` | NEW (generalized from ModelPill: variant + direction + controlled) |
| `components/chat/ModelPill.tsx` | DELETE |
| `components/chat/ChatArea.tsx` | accept `modelId`/`onModelChange`, render ModelSelect (pill, down) |
| `components/chat/InputCard.tsx` | accept `modelId`/`onModelChange`, replace static chip with ModelSelect (chip, up); send icon → SendHorizontal |
| `app/chat/page.tsx` | own `modelId` state, pass to ChatArea + InputCard |

---

### Task 1: ModelSelect (reusable controlled selector)

**Files:** Create `components/chat/ModelSelect.tsx`; delete `components/chat/ModelPill.tsx`.

- [ ] **Step 1:** Create `components/chat/ModelSelect.tsx`

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/cn";
import { MOCK_MODELS } from "@/lib/mockData";

type ModelSelectProps = {
  value: string;
  onChange: (id: string) => void;
  variant: "pill" | "chip";
  direction?: "down" | "up";
  className?: string;
};

/**
 * Controlled model selector used in two places (top pill + composer chip). Both
 * share the parent's selected-model state, so changing one updates both.
 *
 * @param value - Selected model id.
 * @param onChange - Invoked with the chosen model id.
 * @param variant - "pill" (full label) or "chip" (compact composer style).
 * @param direction - Dropdown opens "down" (default) or "up".
 * @param className - Extra classes for the wrapper.
 */
export default function ModelSelect({
  value,
  onChange,
  variant,
  direction = "down",
  className,
}: ModelSelectProps) {
  const t = useTranslations("chat");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected =
    MOCK_MODELS.find((model) => model.id === value) ?? MOCK_MODELS[0];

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

  const select = (id: string) => {
    onChange(id);
    close();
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

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {variant === "pill" ? (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t("model")}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-1.5 text-sm transition-colors hover:border-era-accent/40"
        >
          <span className="h-2 w-2 rounded-full bg-era-success" />
          <span className="hidden text-era-fg md:inline">
            {selected.provider}
          </span>
          <span className="text-era-accent">{selected.name}</span>
          <span className="hidden text-era-accent md:inline">
            · {selected.cost} cr
          </span>
          <ChevronDown
            size={16}
            strokeWidth={1.5}
            className={cn(
              "text-era-fg-mute transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={t("model")}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-era-line bg-era-bg-2 px-3 py-1 text-xs text-era-fg-mute transition-colors hover:text-era-fg"
        >
          {selected.name} · {selected.cost} cr
          <ChevronDown
            size={14}
            strokeWidth={1.5}
            className={cn("transition-transform", open && "rotate-180")}
          />
        </button>
      )}

      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("model")}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            "era-menu-in absolute left-1/2 z-50 w-[240px] max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-[14px] border border-era-line bg-era-bg-2 p-2 shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]",
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2",
          )}
        >
          {MOCK_MODELS.map((model) => {
            const active = model.id === value;
            return (
              <button
                key={model.id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => select(model.id)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-[10px] px-2.5 py-2 text-left text-sm outline-none transition-colors focus-visible:ring-1 focus-visible:ring-era-accent",
                  active ? "bg-era-accent-soft" : "hover:bg-secondary",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={cn(
                      "truncate font-medium",
                      active ? "text-era-accent" : "text-era-fg",
                    )}
                  >
                    {model.name}
                  </span>
                  <span className="truncate text-xs text-era-fg-mute">
                    {model.provider}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-era-fg-mute">
                  {model.cost} cr
                </span>
                {active ? (
                  <Check
                    size={16}
                    strokeWidth={2}
                    className="shrink-0 text-era-accent"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 2:** Delete `components/chat/ModelPill.tsx`

```bash
rm "components/chat/ModelPill.tsx"
```

---

### Task 2: ChatArea uses ModelSelect (pill)

**Files:** `components/chat/ChatArea.tsx`

- [ ] **Step 1:** Replace `ChatArea.tsx`

```tsx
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
 * column of messages.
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
      </div>
    </div>
  );
}
```

---

### Task 3: InputCard uses ModelSelect (chip) + send icon

**Files:** `components/chat/InputCard.tsx`

- [ ] **Step 1:** Change the lucide import line

```tsx
import { SendHorizontal, Paperclip } from "lucide-react";
```

- [ ] **Step 2:** Add `modelId` / `onModelChange` to props + import ModelSelect

```tsx
import ModelSelect from "@/components/chat/ModelSelect";
```
```tsx
type InputCardProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  modelId: string;
  onModelChange: (id: string) => void;
  web: boolean;
  onToggleWeb: () => void;
  think: boolean;
  onToggleThink: () => void;
};
```
and add `modelId, onModelChange` to the destructured params.

- [ ] **Step 3:** Replace the static model chip span with the selector

From:
```tsx
        <span className="inline-flex items-center rounded-full border border-era-line bg-era-bg-2 px-3 py-1 text-xs text-era-fg-mute">
          GPT-5.2 · 6 cr
        </span>
```
To:
```tsx
        <ModelSelect
          value={modelId}
          onChange={onModelChange}
          variant="chip"
          direction="up"
        />
```

- [ ] **Step 4:** Swap the send icon

From:
```tsx
          <ArrowUp size={16} strokeWidth={2} />
```
To:
```tsx
          <SendHorizontal size={16} strokeWidth={2} />
```

---

### Task 4: Chat page owns model state

**Files:** `app/chat/page.tsx`

- [ ] **Step 1:** Add the state + imports and wire both

Add import:
```tsx
import { MOCK_MESSAGES, MOCK_TASKS, MOCK_MODELS } from "@/lib/mockData";
```
Add state:
```tsx
  const [modelId, setModelId] = useState(MOCK_MODELS[0].id);
```
Pass to ChatArea:
```tsx
      <ChatArea
        messages={MOCK_MESSAGES}
        modelId={modelId}
        onModelChange={setModelId}
      />
```
Pass to InputCard:
```tsx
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
```

- [ ] **Step 2:** Verify — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`.

---

### Task 5: Final verification (Playwright)

- [ ] **Step 1:** Desktop `/chat`: change model via TOP pill → composer chip updates to the same model. Change via COMPOSER chip (dropdown opens upward) → top pill updates. Both show the checkmark on the active model.
- [ ] **Step 2:** Send button shows the paper-plane (`SendHorizontal`) icon.
- [ ] **Step 3:** Mobile 390/320: composer chip selector opens within viewport (up, left-aligned), no overflow. Dark + light.

---

## Self-Review

**Coverage:** reusable controlled `ModelSelect` (T1), pill in ChatArea (T2), chip in InputCard + send icon (T3), lifted state wiring both (T4), verification (T5). ✅

**Placeholder scan:** none.

**Type consistency:** `ModelSelect` props (`value`/`onChange`/`variant`/`direction`) consistent across ChatArea (pill/down) and InputCard (chip/up). `modelId: string` + `onModelChange: (id) => void` threaded page → ChatArea/InputCard identically. `MOCK_MODELS[0].id` default. Old `ModelPill` import removed (deleted T1); InputCard no longer references `ArrowUp`.
