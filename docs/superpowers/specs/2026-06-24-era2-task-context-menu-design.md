# Era2 — Task Context Menu («⋯») Design Spec

> Date: 2026-06-24
> Source: `era2-task-context-menu-spec.md`
> Decisions: core actions real + Подробности/Скачать/Поделиться as toast placeholders; toast system with undo-delete; flip up/down + mobile bottom-sheet; «Копировать промпт» copies the task title.

---

## Goal

Turn the task card «⋯» button into an adaptive context menu whose items depend on task status. Add a lightweight toast system (with undo for delete). Core actions mutate the queue and update stats; peripheral actions show placeholder toasts.

---

## New / changed files

```
components/providers/ToastProvider.tsx  — toast context + Toaster (NEW)
components/queue/TaskMenu.tsx           — adaptive «⋯» popover / bottom-sheet (NEW)
components/layout/MenuItem.tsx          — add optional `dense` prop (18px icon, 36px row)
components/queue/TaskActions.tsx        — primary button + TaskMenu (rewrite)
components/queue/TaskCard.tsx           — pass task + action handlers down
components/queue/TaskList.tsx           — thread handlers
app/queue/page.tsx                      — implement handleTaskAction + undo-delete (uses useToast)
app/layout.tsx                          — wrap children in ToastProvider
app/globals.css                         — add bottom-sheet slide keyframe
messages/ru.json                        — menu + toast strings
types/index.ts                          — add TaskAction type
```

---

## 1. Toast system (`ToastProvider`)

- Client context provider wrapping the app (inside `ThemeProvider`).
- `useToast()` → `{ showToast(t) }` where `t = { message: string; actionLabel?: string; onAction?: () => void }`.
- Internal queue of toasts (unique numeric id from a ref counter). Auto-dismiss after 5s (`setTimeout`). Manual dismiss when action clicked.
- Toaster: `fixed bottom-4 left-1/2 -translate-x-1/2 z-[60]` stack, each toast = `rounded-[12px] border border-era-line bg-era-bg-2 px-4 py-3 text-sm text-era-fg` + StatusBar shadow; optional action button in `text-era-accent`.
- Entry uses `era-menu-in` animation (reused).
- `layout.tsx`: `NextIntlClientProvider > ThemeProvider > ToastProvider > {children}`.

---

## 2. MenuItem (`dense`)

Add `dense?: boolean` to the existing `components/layout/MenuItem.tsx`:
- dense → `h-9` row, `Icon size={18}`, retains gap/padding feel of the spec (px-2.5).
- non-dense (account menu) unchanged (`h-10`, icon 20).
- No `disabled` prop needed — irrelevant items are hidden, not disabled (per our scope).

---

## 3. TaskMenu (the «⋯» popover)

### Trigger
- 34×34 button, `rounded-lg border border-form-border bg-secondary text-era-fg-mute`.
- Open state: `bg-era-bg-3 text-era-fg`.
- `aria-haspopup="menu"`, `aria-expanded`, `aria-label` = `queue.menuTrigger`.

### Panel positioning
- Desktop (`md+`): `absolute right-0 w-[220px]`, opens downward (`top-full mt-1.5`) or upward (`bottom-full mb-1.5`) — direction decided on open by measuring `triggerRef.getBoundingClientRect()` against `window.innerHeight` (computed in the click handler, not an effect — avoids `set-state-in-effect`).
- Mobile (`max-md`): bottom-sheet — `fixed inset-x-4 bottom-4 z-50` + a mobile-only backdrop (`fixed inset-0 bg-black/40`). Slide-up via `era-sheet-in` keyframe.
- Panel style: `rounded-[16px] border border-era-line bg-era-bg-2 p-2` + StatusBar two-layer shadow.
- `role="menu"`, `aria-label` = `queue.menuTrigger`.

### a11y (full)
- Open → focus first item; close (Esc / select) → focus back to trigger; outside click → close (no focus move).
- ArrowUp/Down (wrap), Home/End, Esc — via `querySelectorAll('[role="menuitem"]')` (same pattern as AccountMenu).
- Only one menu open at a time is achieved naturally: opening another card's menu fires a mousedown outside the first → first closes.

### Items per status (order from spec §5; `—` = divider before delete)

| Status | Items |
|--------|-------|
| processing | details · copyPrompt · cancel · — · delete |
| queued | details · copyPrompt · promote · cancel · — · delete |
| done | details · download · share · retry · duplicate · copyPrompt · — · delete |
| error | details · retry · copyPrompt · — · delete |
| cancelled | details · retry · duplicate · copyPrompt · — · delete |

Built by `getMenuItems(status)` returning an ordered list of `{ key, icon, labelKey, run }` with a divider marker before `delete`.

### Item icons (lucide)
details `Info` · copyPrompt `ClipboardCopy` · download `Download` · share `Share2` · retry `RotateCcw` · duplicate `Copy` · promote `ArrowUp` · cancel `X` · delete `Trash2` (destructive).

### Action wiring
- **Local (in TaskMenu, via `useToast`):**
  - details / download / share → `showToast({ message: queue.toast.soon })`
  - copyPrompt → `navigator.clipboard.writeText(task.title)` → `showToast({ message: queue.toast.promptCopied })`
- **Queue mutations (call up via `onTaskAction(action, id)`):** retry, duplicate, promote, cancel, delete. The page performs the mutation **and** shows the toast (delete includes undo). After calling, TaskMenu just closes.

---

## 4. TaskActions (rewrite)

- Renders the **primary** status button (unchanged mapping) + `TaskMenu`.
- Primary mapping: processing → cancel (`onTaskAction('cancel')`); error/cancelled → retry (`onTaskAction('retry')`); done → download (local toast placeholder); queued → no primary.
- Props: `task: Task`, `onTaskAction: (action: TaskAction, id: string) => void`.

---

## 5. Page handlers (`app/queue/page.tsx`)

`type TaskAction = "retry" | "duplicate" | "promote" | "cancel" | "delete"` (in `types/index.ts`).

`handleTaskAction(action, id)` using `useToast()`:
- **cancel** → set task.status = "cancelled" → toast `cancelled`.
- **retry** → insert a queued copy (new id, status "queued", progress undefined) at top → toast `retried`.
- **duplicate** → insert a queued copy at top → toast `duplicated`.
- **promote** → move task to index 0 → toast `promoted`.
- **delete** → remove task (remember index + value) → toast `deleted` with action `undo` that re-inserts at the original index.
- New ids: `crypto.randomUUID()`.
- Stats already recompute from `tasks` (no extra work).

`clearDone` unchanged. The old `onAction`/`handleAction` (delete-all-purpose) is replaced by `onTaskAction`.

---

## 6. Animations (`globals.css`)

- Popover reuses `.era-menu-in`.
- Add bottom-sheet:
```css
@keyframes era-sheet-in {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}
.era-sheet-in { animation: era-sheet-in 150ms ease-out; }
```

---

## 7. i18n (`messages/ru.json`, `queue` namespace)

Reuse existing `cancel` / `download` / `retry`. Add:
```json
"menuTrigger": "Действия с задачей",
"details": "Подробности",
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
```

---

## 8. Color mapping (tokens)

| Spec | Token/class |
|------|-------------|
| «⋯» bg / border | `bg-secondary` / `border-form-border` |
| «⋯» open bg / icon | `bg-era-bg-3` / `text-era-fg` |
| menu bg / border | `bg-era-bg-2` / `border-era-line` |
| item hover | `hover:bg-secondary hover:text-era-fg` |
| item default | `text-era-fg-dim` (icon currentColor) |
| destructive | `text-destructive hover:bg-era-danger-soft` |
| focus | `focus-visible:ring-1 focus-visible:ring-era-accent` |

---

## Constraints

- Client components; comments/JSDoc English; icons via lucide; no overflow at 320px.
- Works dark + light (tokens theme-aware).
- Verify: `tsc`, `lint`, `build`, Playwright (open per status, item sets correct, copy/cancel/retry/duplicate/promote/delete+undo, flip up on bottom card, mobile bottom-sheet, Esc/outside-close, dark+light).

## Out of scope

- Real Подробности panel, real download/share, scroll-to/highlight new task after retry, exit animations.
