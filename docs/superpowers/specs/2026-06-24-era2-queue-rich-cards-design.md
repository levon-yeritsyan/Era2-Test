                                             layouts) Design Spec

> Date: 2026-06-24
> Sources: `era2-queue-mobile-detailed.md` + reference screenshot
> Decisions: scope = mobile + desktop; add a sensible success green; rename processing → «Идёт»

---

## Goal

Bring the Queue screen up to the detailed Figma mobile spec — richer task cards (task-type thumb icon, model badge, meta, progress bar, status + percent/position, per-status action buttons), titled header with subtitle, stat dots, solid-orange active chips, mobile search collapsed to an icon button. Apply the richer data to **both** mobile (vertical card) and desktop (horizontal card).

---

## 1. Data model (`types/index.ts`)

```ts
export type TaskType = "image" | "video" | "text" | "audio";

export type TaskStatus =
  | "queued"
  | "processing"
  | "done"
  | "error"
  | "cancelled";

export type Task = {
  id: string;
  title: string;
  status: TaskStatus;
  type: TaskType;
  /** Generation model name, e.g. "Midjourney v6". */
  model: string;
  /** Secondary meta line after the model badge, e.g. "≈ 30 сек · 80 cr". */
  meta: string;
  /** Completion percent (0–100) — present only for `processing`. */
  progress?: number;
  /** ISO 8601 creation timestamp. */
  createdAt: string;
};
```

- `TaskListItem` (in TaskList) collapses into `Task` (drop the separate `meta`/`thumbSrc` extension; `meta` is now a first-class field, thumbnails are icon-based not images).

---

## 2. Mock data (`lib/mockData.ts`) — from the screenshot/spec

| # | title | model | type | status | progress | meta |
|---|-------|-------|------|--------|----------|------|
| 1 | Неоновый киберпанк-город под дождём | Midjourney v6 | image | processing | 64 | ≈ 30 сек · 80 cr |
| 2 | Дрон-облёт горного озера на рассвете | Kling 3.0 | video | processing | 28 | ≈ 2 мин · 150 cr |
| 3 | Сценарий рекламного ролика для кофейни | GPT-4o | text | queued | — | позиция 3 · 6 cr |
| 4 | Минималистичный логотип кофейни | Flux | image | done | — | за 12 сек · 80 cr |
| 5 | Озвучка приветствия мужским голосом | ElevenLabs | audio | error | — | недостаточно кредитов |
| 6 | Постер ретро-футуризм | Seedream | image | cancelled | — | отменено вручную |

- **Stats numbers** stay computed from the task list (functional). Reviewer note: screenshot shows В очереди 3 / Идёт 2 / Готово 48 / Ошибка 1 as illustrative global metrics — if you want those exact static numbers instead, say so and I'll hardcode them.

---

## 3. Tokens (`app/globals.css`) — add success green + secondary

Add to both theme blocks (referenced in `@theme inline`):

| Token | Dark | Light |
|-------|------|-------|
| era-success | #3FB950 | #1A7F37 |
| era-success-soft | #0F2A16 | #DCFCE7 |
| secondary (from era2-design.md, was missing) | #1A1514 | #EFE8E3 |

(`cancelled` reuses muted tokens — no new color.)

---

## 4. i18n (`messages/ru.json`)

- Rename processing label: `status.processing` and `filters.processing` → «Идёт».
- Add `status.cancelled` → «Отменено».
- `queue.title` → «Очередь генераций»; add `queue.subtitle` → «Все ваши задачи в реальном времени».
- Add action aria-labels under `queue`: `cancel` → «Отменить», `download` → «Скачать», `retry` → «Повторить», `more` → «Действия».
- Add `nav.search` → «Поиск» (aria-label for the mobile search icon button).
- Filters chips remain 5: all / queued / processing / done / error (no `cancelled` chip).

---

## 5. Header — responsive search

- **Mobile (<md):** search collapses to a round 36×36 icon button (lucide `Search`) with border, matching theme/avatar buttons. No text field.
- **Desktop (md+):** the existing `SearchBar` text field.
- New component `SearchButton.tsx` (icon-only). `Header` renders `SearchButton` on mobile (`md:hidden`) and `SearchBar` on desktop (`hidden md:flex`). Search state still owned by Header → `onSearchChange`.
- `UserAvatar` gradient set to spec value: `from-[#8C4D99] to-[#4D3380]`.

---

## 6. TitleRow

- Becomes a title block: «Очередь генераций» (h1) + subtitle «Все ваши задачи в реальном времени» (`text-era-fg-mute`), stacked (`flex-col gap-1`).
- «Очистить готовые» button shows on **desktop only** (`hidden md:inline-flex`); hidden on mobile per spec.
- Layout: `flex flex-col gap-2 md:flex-row md:items-start md:justify-between` (title block left, clear button right on md+).

---

## 7. StatsBar — colored dots + «Идёт»

- 2×2 grid on mobile, row on desktop (unchanged).
- Each card top row: colored dot + label; bottom: number.
- Dot colors: queued → `bg-era-fg-mute`, processing → `bg-era-accent`, done → `bg-era-success`, error → `bg-destructive`.
- Labels via `status` namespace (now «В очереди / Идёт / Готово / Ошибка»).

---

## 8. Toolbar (chips) — solid orange active

- Active chip: `bg-era-accent text-white` (solid orange, white text).
- Inactive: `bg-era-bg-2 text-era-fg-mute` (secondary), hover to `text-era-fg`.
- Mobile: horizontal scroll (`overflow-x-auto`, `shrink-0`) — unchanged.

---

## 9. Task card — rich content, responsive

New/changed components:

```
components/queue/
  TaskThumb.tsx     — 56×56 gradient + task-type icon (Image/Video/MessageSquare/Music)
  TaskMeta.tsx      — model badge (mono, orange dot + name) + meta text
  TaskProgress.tsx  — thin progress bar (track era-bg-3, fill era-accent) — processing only
  TaskActions.tsx   — per-status action buttons (+ "more")
  TaskCard.tsx      — responsive composition
  Badge.tsx (ui)    — add `cancelled`, green `done`, «Идёт» via i18n
```

### TaskThumb
- Keeps `from-[#3B1A0A] to-[#1A1614]` gradient. Adds a centered icon by `type`:
  - image → `Image`, video → `Play`, text → `MessageSquare`, audio → `Music` (lucide), `text-era-accent-hi`.

### TaskMeta
- Row: orange model badge = small dot (`bg-era-accent`) + model name in `font-mono text-era-accent-2`; then meta text in `text-era-fg-mute`.

### TaskProgress
- `h-[5px] rounded-full bg-era-bg-3` track, inner `bg-era-accent` width = `progress%`. Rendered only when `status === "processing"`.

### TaskActions (per status)
- processing → Cancel (`X`) + More (`MoreHorizontal`)
- done → Download (`Download`) + More
- error / cancelled → Retry (`RotateCcw`) + More
- queued → More only
- Each is a round ghost icon button (`text-era-fg-low hover:text-era-fg`).

### Badge (status pill) — used in the `bot`/`right` block
- queued → muted (`bg-era-bg-2 text-era-fg-mute`)
- processing → accent (`bg-era-accent-soft text-era-accent-2`)
- done → green (`bg-era-success-soft text-era-success`)
- error → red (`bg-era-danger-soft text-destructive`)
- cancelled → muted (`bg-era-bg-2 text-era-fg-low`)
- Optional leading icon kept (status icon). Label via `status` namespace.

### Percent / position text
- processing → «{progress}%» next to the badge.
- queued → position text already lives in `meta` ("позиция 3 · …"); no extra element.

### TaskCard layout
- Active (`processing`) card → orange border `border-era-accent/35`; others → `border-era-line`.

**Mobile (vertical):**
```
<div flex-col gap-3 p-3.5 rounded-task border bg-card>
  <top: flex gap-3> TaskThumb | [title (2 lines) + TaskMeta] </top>
  {processing && <TaskProgress/>}
  <bot: flex justify-between>
     <left: Badge + percent>   <right: TaskActions>
  </bot>
</div>
```

**Desktop (md+, horizontal):**
```
<div md:flex-row md:items-center md:gap-4 md:px-4 md:py-[14px]>
  TaskThumb
  <mid: flex-1 flex-col gap-1> title | TaskMeta | {processing && TaskProgress} </mid>
  <right: flex items-center gap-3> Badge + percent | TaskActions </right>
</div>
```
- Achieved with responsive classes on one component (mobile-first, `md:` overrides).

---

## 10. Constraints

- All comments/JSDoc English; icons via lucide; no inline styles; no fixed widths > 320px on mobile.
- Keep dark palette values unchanged; add only success tokens.
- `formatTime`/date-fns and i18n stay intact.
- Verify: `tsc`, `lint`, `build`, plus Playwright at 320 / 390 / 768 / 1440 in dark and light.

## 11. Precise values audit (line-by-line vs Figma)

Exact values to match (in addition to the structural changes above):

| Element | Current | Target |
|---------|---------|--------|
| Logo «era2» font size | 16px | **20px** (`text-xl`), Geist 600 |
| Logo «E» gradient | `era-accent`→`era-accent-2` | exact `#E85421`→`#FF7A3D` (kept via tokens; negligible) |
| Header padding (mobile) | `px-4` (16) | 16 ✓ |
| body padding (mobile) | `py-6` (24/24) | **T24 / B48** → `pt-6 pb-12` |
| body gap (mobile) | `gap-5` (20) | 20 ✓ |
| tl gap | — | 4px (`gap-1`) |
| stat card padding | `p-4` (16) | **14** (`p-3.5`) |
| stat card gap | `gap-1` (4) | **6** (`gap-1.5`) |
| stat card radius/border/bg | 16 / 1 / bg-era-bg-1 | ✓ |
| stat dot | none | colored dot per status |
| chips gap | `gap-2` (8) | 8 ✓ |
| chip h-padding | `px-3` (12) | **14** (`px-3.5`) |
| chip height | auto | **fixed 34** (`h-[34px]`) |
| chip inactive bg | transparent | **`bg-secondary` #1A1514** |
| chip active | accent-soft/accent-2 | **`bg-era-accent text-white`** |
| list gap | `gap-2` (8) | **10** (`gap-2.5`) |
| task card padding/gap | — | 14 / 12 (`p-3.5 gap-3`) |
| thumb size/radius | 56 / 12 | ✓ |
| thumb icon (image) | (planned `Image`) | **half-circle ◐** (`Contrast`) |
| thumb icon (video/text/audio) | — | `Play` / `MessageSquare` / `Music` |
| progress bar height | — | **5px** (`h-[5px]`) |

## 12. Out of scope

- Real generation logic / functional action buttons (they are visual + log only).
- Sort dropdown.
- Chat changes.
