# Era2 — Model Selector (ModelPill dropdown) Design Spec

> Date: 2026-06-24
> Decisions: sensible mock model list; store models + profile in `lib/mockData.ts`.

---

## Goal

Make the chat `ModelPill` a working selector: clicking it opens a dropdown of models; picking one updates the pill. Centralize mock data — add `MOCK_MODELS` and move the account profile into `MOCK_USER` (out of i18n).

---

## Data (`types/index.ts` + `lib/mockData.ts`)

```ts
// types/index.ts
export type Model = {
  id: string;
  name: string;     // "GPT-5.2"
  provider: string; // "ChatGPT"
  cost: number;     // credits
};

export type User = {
  name: string;
  email: string;
  initial: string;
};
```

```ts
// lib/mockData.ts (add)
export const MOCK_MODELS: Model[] = [
  { id: "gpt-5-2", name: "GPT-5.2", provider: "ChatGPT", cost: 6 },
  { id: "gpt-5-mini", name: "GPT-5 mini", provider: "ChatGPT", cost: 2 },
  { id: "claude-4-8", name: "Claude 4.8", provider: "Anthropic", cost: 8 },
  { id: "gemini-3", name: "Gemini 3", provider: "Google", cost: 5 },
];

export const MOCK_USER: User = {
  name: "Анна Смирнова",
  email: "anna@era2.ai",
  initial: "A",
};
```

Default selected model = `MOCK_MODELS[0]` (GPT-5.2).

---

## ModelPill (rewrite — functional dropdown)

Owns local state: `open`, `selectedId` (default `MOCK_MODELS[0].id`). Self-contained (selection is visual; no parent wiring).

### Trigger (the pill)
- Same look as now: `inline-flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-1.5 text-sm`.
- Content from the selected model:
  - dot `bg-era-success`
  - provider (`hidden md:inline text-era-fg`) = `selected.provider`
  - name (`text-era-accent`) = `selected.name`
  - cost (`hidden md:inline text-era-accent`) = `· {cost} cr`
  - `ChevronDown` (rotates when open).
- `aria-haspopup="menu"`, `aria-expanded`, `aria-label` = `chat.model`. Open ring optional (skip; chevron rotation suffices).

### Dropdown
- `absolute left-1/2 top-full z-50 mt-2 w-[240px] -translate-x-1/2 rounded-[14px] border border-era-line bg-era-bg-2 p-2` + StatusBar shadow + `era-menu-in`.
- `role="menu"`, `aria-label` = `chat.model`.
- One row per model (`role="menuitem"`, `tabIndex=-1`):
  - left: name (`text-era-fg`), small provider under/after it (`text-xs text-era-fg-mute`) — render as `name` + ` · {provider}` muted.
  - right: `{cost} cr` (`text-era-fg-mute`) and a `Check` (era-accent) when selected.
  - selected row bg `bg-era-accent-soft`; others `hover:bg-secondary`.
- Click row → `setSelectedId(id)` + close + return focus to trigger.

### a11y (same pattern as AccountMenu/TaskMenu)
- Open → focus first/selected item; close (Esc / select) → focus trigger; outside click → close.
- Arrow Up/Down (wrap), Home/End, Esc — via `querySelectorAll('[role="menuitem"]')`.
- Entries built as pure data; action resolved by id in a stable handler (avoids the `react-hooks/refs` lint).

---

## AccountMenu (profile from mockData)

- Import `MOCK_USER`. Use `MOCK_USER.name` / `.email` for the profile header; pass `MOCK_USER.initial` to both `Avatar`s (trigger + header).
- Remove `t("name")` / `t("email")` usage.

## i18n (`messages/ru.json`)

- Remove `account.name`, `account.email` (now in mockData). Keep `account.menu/profile/settings/logout`.
- No new keys (model names are proper nouns; `chat.model` aria already exists).

---

## Constraints

- Client component; comments/JSDoc English; icons via lucide; no overflow at 320px; dark + light.
- Dropdown centered under the (centered) pill; fits within 320px (`w-[240px]` + `max-w-[calc(100vw-2rem)]`).
- Verify: tsc, lint, build, Playwright (open, select a model → pill updates + checkmark moves, Esc/outside close, 320/desktop, dark+light).

## Out of scope

- Real model effect on responses; per-model behavior. Selection is visual state only.
