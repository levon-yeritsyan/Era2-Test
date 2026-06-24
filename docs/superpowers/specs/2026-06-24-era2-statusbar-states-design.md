# Era2 — StatusBar 3 States Design Spec

> Date: 2026-06-24
> Source: `era2-statusbar-states.md`
> Decisions: 3 states on desktop AND mobile (one floating indicator); Russian plural via ICU.

---

## Goal

Rebuild the chat StatusBar as a floating indicator with three states that switch by the number of active generations: a compact **collapsed** pill, a **single** card (1 active), and a **multiple** card (2+). Driven by `MOCK_TASKS` (processing + queued). Same behavior on desktop and mobile (only positioning/width differ).

---

## State machine

```
active = tasks where status ∈ {processing, queued}
0 active            → render nothing (hidden)
expanded = false    → COLLAPSED pill
expanded = true & active.length === 1 → SINGLE card
expanded = true & active.length >= 2  → MULTIPLE card
```
- Default `expanded = false` (resting state is the pill).
- Pill click → `expanded = true`.
- Card chevron / Esc / outside click → `expanded = false`.
- Card body / «Открыть очередь» → `router.push("/queue")`.
- `percent` = rounded average of processing progress (0 if none).

State lives in one `StatusBar` component (single `expanded` boolean). Replaces the old desktop-popover + mobile-docked-bar split.

---

## Positioning (floating, fixed)

- Container `fixed z-30 right-4 bottom-[92px] md:right-6 md:bottom-6` (mobile clears the composer; desktop bottom-right).
- Cards: `w-[300px]` (single) / `w-[332px]` (multiple), both `max-w-[calc(100vw-2rem)]`. Pill: `w-fit`.
- All states use the StatusBar shadow + `era-menu-in` entry.

---

## 1. COLLAPSED pill

```tsx
<button onClick={expand} className="inline-flex items-center gap-2 rounded-full border border-era-accent/40 bg-era-bg-2 px-4 py-2 shadow-[...]">
  <Loader className="animate-spin text-era-accent" size={16} />
  <span className="text-sm font-medium text-era-fg">{t("statusGenerations", { count })}</span>
  <span className="font-mono text-sm font-medium text-era-accent-2">· {percent}%</span>
</button>
```
`aria-expanded={false}`, `aria-label={t("statusTitle")}`.

## 2. SINGLE card (1 active)

`w-[300px] rounded-[18px] border border-era-accent/35 bg-era-bg-2 p-3` + shadow. Uses `active[0]`.
- **header** (`flex items-center gap-2.5`): spinner `Loader` (accent) + column [ title `t("generating." + type)` (`text-sm font-medium text-era-fg`) ; subtitle «{model} · {progress}%» (`text-xs text-era-fg-mute`) ] + collapse chevron + queue arrow button (`ArrowRight`, → `/queue`).
  - Single header has BOTH: chevron (collapse) and the body is clickable to queue. Per spec it shows «→». Use one `ArrowRight` button → `/queue`, plus a small collapse chevron. To keep it simple: header has the collapse chevron; the whole body row is a button → `/queue`.
- **body** (`mt-3 flex items-center gap-2.5`): thumb (40×40 gradient + type icon) + column [ prompt = `active[0].title` (`truncate text-sm text-era-fg`) ; `<TaskProgress value={progress}>` (or «в очереди» if queued) ].
- Clicking the body navigates to `/queue`.

## 3. MULTIPLE card (2+ active)

`w-[332px] rounded-[18px] border border-era-accent/35 bg-era-bg-2 p-4 flex flex-col gap-3` + shadow.
- **wh** header button (collapse): spinner + column [ «Генерации идут» (`statusTitle`) ; «{count} активны · {percent}%» (`statusSummary`) ] + chevron (rotates).
- **wlist**: rows — `StatusRow` each = thumb (28×28 gradient + type icon) + column [ name `truncate text-sm text-era-fg` ; processing → `<TaskProgress>` , queued → nothing ] + trailing `processing ? "{progress}%" : t("queued")` (`font-mono text-xs text-era-accent-2` / muted for queued).
- **wf** footer: `border-t border-form-border pt-3` → «Открыть очередь →» button → `/queue`.

---

## Shared bits

- **Thumb helper** (inline): `<span className="flex h-{n} w-{n} items-center justify-center rounded-[8px] bg-gradient-to-br from-[#3B1A0A] to-[#1A1614] text-era-accent-hi"><Icon/></span>` with type→icon map (Contrast/Play/MessageSquare/Music). Sizes: 40 (single), 28 (multiple rows).
- **Progress bar**: reuse `components/queue/TaskProgress.tsx`.
- a11y: Esc + outside-click collapse; cards `role` not strictly menu (it's a widget) — keep buttons with aria-labels; collapse buttons `aria-label={t("toggleStatus")}`.

---

## i18n (`messages/ru.json`, `chat`)

Keep `statusTitle`, `statusSummary`, `queued`, `openQueue`, `toggleStatus`. Add:
```json
"statusGenerations": "{count, plural, one {# генерация} few {# генерации} many {# генераций} other {# генерации}}",
"generating": {
  "image": "Генерация изображения",
  "video": "Генерация видео",
  "text": "Генерация текста",
  "audio": "Генерация аудио"
}
```

---

## Constraints

- Client component; comments/JSDoc English; icons via lucide; no overflow at 320px; dark + light.
- Verify: tsc, lint, build, Playwright — with current mock (3 active → pill «3 генерации · 46%» → expand → multiple card with 2 progress rows + 1 «в очереди» + openQueue→/queue; chevron → collapse). Single state verified by reasoning/temporary 1-active check. 320 + desktop, dark+light.

## Out of scope

- Real generation progress streaming; auto-advance between states over time.
