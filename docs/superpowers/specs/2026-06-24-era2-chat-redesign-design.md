# Era2 — Chat + Status Redesign Design Spec

> Date: 2026-06-24
> Source: `era2-chat-status-detailed.md`
> Decisions: Веб/Думать = working toggles, modelPill/attach = visual; StatusBar list derived from MOCK_TASKS; StatusBar collapse/expand interactive.

---

## Goal

Rebuild the Chat screen to match the detailed Figma spec: centered model pill, redesigned message bubbles (mirrored tails, accent vs card), tabbed composer that merges with the input card, a composer toolbar (attach/model/Веб/Думать/send), and a StatusBar that is a floating popover on desktop and a docked collapsible bar on mobile, fed by the queue tasks.

---

## Components

```
components/chat/
  ModelPill.tsx        — NEW: centered "● ChatGPT · GPT-5.2 · 6 cr ▾" (visual)
  ChatMessage.tsx      — rewrite: mirrored user/assistant bubbles
  ChatArea.tsx         — update: ModelPill on top + centered 780 message column
  ComposerTabs.tsx     — rewrite: top-rounded tabs that merge into the input card
  InputCard.tsx        — rewrite: textarea + toolbar (attach/model/Веб/Думать/send)
  StatusBar.tsx        — rewrite: desktop floating popover + mobile docked bar (from tasks)
  StatusBarItem.tsx    — DELETE (replaced by inline generation rows)
app/chat/page.tsx      — rewrite: assemble + state (tab, input, web, think)
lib/mockData.ts        — update MOCK_MESSAGES (spec text); remove MOCK_STATUS_ITEMS
messages/ru.json       — chat keys (toolbar, tabs, status, placeholder)
```

---

## 1. ModelPill (NEW, visual)

- Centered, `mx-auto inline-flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-1.5`.
- Content: green dot (`bg-era-success`) + «ChatGPT» (`text-era-fg`) + «GPT-5.2 · 6 cr» (`text-era-accent`) + `ChevronDown` (16).
- Mobile (`<md`): collapse the middle text to just «GPT-5.2» (hide «ChatGPT ·» and «· 6 cr»). Model strings are constants (proper nouns), not i18n.
- Click is visual (no dropdown) — `aria-label` from `chat.model`.

## 2. ChatMessage (rewrite — mirrored bubbles)

```tsx
type ChatMessageProps = { role: "user" | "assistant"; content: string; createdAt: string };
```
- Row: `flex` with `justify-end` (user) / `justify-start` (assistant).
- **User bubble:** `max-w-[85%] md:max-w-[440px] rounded-[18px_18px_6px_18px] bg-era-accent/15 px-4 py-3 text-era-fg whitespace-pre-line`.
- **Assistant bubble:** `max-w-[90%] md:max-w-[560px] rounded-[18px_18px_18px_6px] border border-form-border bg-card px-4 py-3 text-era-fg whitespace-pre-line`.
- Timestamp below via `formatTime(createdAt)` (`text-xs text-era-fg-low`, aligned to the bubble side).
- `whitespace-pre-line` renders the assistant's numbered list (newlines in content).

## 3. ChatArea (update)

```tsx
<div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 md:px-6">
  <ModelPill className="mx-auto" />
  <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4">
    {messages.map(...ChatMessage)}
  </div>
</div>
```

## 4. ComposerTabs (rewrite — merge with input)

- Row `flex items-end gap-1` of 4 tabs. Each tab: `rounded-t-[12px] border border-b-0 px-4 h-10 text-sm`.
- Active (`text`): `border-era-line bg-era-bg-1 text-era-accent` (visually continues into the input card below).
- Inactive: `border-transparent text-era-fg-mute hover:text-era-fg`.
- Labels: Текст / Изображения / Видео / Аудио. Image tab shows «Изобр.» under `md` (two spans, responsive) and «Изображения» at `md+`.
- Icons kept (lucide) before the label, hidden under a very narrow width is unnecessary (labels are short). Keep icons.

## 5. InputCard (rewrite — toolbar)

- Wrapper: `rounded-[0_22px_22px_22px] border border-era-line bg-era-bg-1 px-4 pb-3 pt-3.5` (TL=0 to dock with the active tab).
- Textarea: placeholder «Напишите сообщение...» (`chat.placeholder`), `min-h-[64px]`.
- **Toolbar row** (`flex items-center gap-2`):
  - Desktop (`md`): attach `Paperclip` (visual) · model chip «GPT-5.2 · 6 cr» (visual, `text-era-fg-mute`) · `ToolbarToggle` «Веб» · `ToolbarToggle` «Думать» · spacer · send button.
  - Mobile (`<md`): model chip «GPT-5.2 · 6 cr» · spacer · send button (attach/Веб/Думать hidden via `hidden md:inline-flex`).
- **ToolbarToggle** (inline): pressed → `bg-era-accent-soft text-era-accent`, default → `text-era-fg-mute hover:text-era-fg`; `aria-pressed`. Веб/Думать states owned by the page.
- Send: round `bg-primary` button with `ArrowUp`, disabled when input empty.

## 6. StatusBar (rewrite — from tasks, collapsible)

Props: `tasks: Task[]` (the page passes MOCK_TASKS).

Derived:
- `generations = tasks.filter(processing|queued)`; `activeCount = generations.length`.
- `percent = round(avg(progress of processing tasks))` (0 if none).

Two blocks in one component (placed between ChatArea and composer in the page flow):

**Desktop popover** (`hidden md:flex`, `md:fixed md:bottom-6 md:right-6 w-[332px] flex-col rounded-[18px] border border-era-accent/35 bg-era-bg-2` + StatusBar shadow):
- `wh` header: `Loader` spinner (animate-spin) + «Генерации идут» + summary «{activeCount} активны · {percent}%» + collapse button `ChevronDown` (rotates when collapsed). Header click toggles `desktopExpanded` (default true).
- When expanded: `wlist` — generation rows (thumb icon by type + title + `processing ? "{progress}%" : chat.queued`, % in `text-era-accent`).
- `wf` footer button: «Открыть очередь →» → `router.push("/queue")`, `border-t border-form-border text-era-accent`.

**Mobile docked bar** (`md:hidden`, in-flow above composer, full width `rounded-[14px] border border-era-accent/35 bg-era-bg-2`):
- Compact strip: spinner + «Генерации идут · {percent}%» + chevron. Tap toggles `mobileExpanded` (default false).
- When expanded: same generation rows + «Открыть очередь →».

Inline `GenerationRow` (thumb icon reuse from TaskThumb's icon map, title, trailing % / queued text).

## 7. Page (`app/chat/page.tsx`) — assembly

```tsx
const [tab, setTab] = useState<ComposerTab>("text");
const [input, setInput] = useState("");
const [web, setWeb] = useState(false);
const [think, setThink] = useState(false);
// layout: Header / ChatArea(messages) / StatusBar(tasks) / composer(tabs+inputCard)
```
- `<main className="relative flex h-screen flex-col bg-era-bg">`.
- Header (sticky already). ChatArea flex-1. StatusBar between chat and composer. Composer at bottom: centered `w-full max-w-[780px]` (mobile `max-w` is full width via w-full).
- send clears input.

## 8. mockData

- `MOCK_MESSAGES` → spec content:
  - user: «Придумай 5 идей для постов в Instagram о кофейне».
  - assistant: «Конечно! Вот 5 идей для постов:\n1. …\n2. …\n3. …\n4. …\n5. …» (short Russian items).
- Remove `MOCK_STATUS_ITEMS` (StatusBar now from MOCK_TASKS). Keep `MOCK_TASKS`.

## 9. i18n (`messages/ru.json`, `chat` namespace)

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
(Drop the old `chars` key — char counter removed.)

## 10. Colors (tokens)

| Spec | Token |
|------|-------|
| user bubble | `bg-era-accent/15` |
| assistant bubble | `bg-card` + `border-form-border` |
| modelPill / active tab / inputCard | `bg-era-bg-1` |
| StatusBar | `bg-era-bg-2` + `border-era-accent/35` |
| accent (send, %, active tab text, openQueue) | `era-accent` |
| model dot | `era-success` (green) |
| placeholder | `era-fg-low` |

## Constraints

- Client components; comments/JSDoc English; icons via lucide; no overflow at 320px; dark + light.
- Verify: tsc, lint, build, Playwright (desktop popover + collapse, mobile docked bar + expand, bubbles, tabs merge, toggles, openQueue→/queue, 320/390/1440, dark+light).

## Out of scope

- Real model switching, real attach/web/think behavior, real generation streaming, message sending to a backend.
