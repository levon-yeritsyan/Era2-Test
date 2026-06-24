# Era2 — Header Redesign + Responsive (320px) Design Spec

> Date: 2026-06-24
> Project: Era2
> Sources: `era2-queue-adaptive-changes.md` (Figma adaptive spec), header mockup

---

## Goal

1. Redesign the shared `Header` to match the mockup: logo (`era2 .ai`), search, theme toggle, avatar. No Queue/Chat nav.
2. Make the whole front responsive from **320px** to desktop (currently assumes 390px). Queue restructures per the adaptive spec; Chat must not break at 320px.

---

## Breakpoints (already in `app/globals.css`)

```
base (0–767px)   → mobile (must work from 320px, fluid)
md:  (768–1439)  → tablet
lg:  (1440+)     → desktop
```

Mobile layouts use **fluid** sizing (`w-full`, `flex-1`, `grid`, `min-w-0`, `%`) — no fixed `px` widths wider than 320px — so they scale smoothly 320 → 767.

---

## Part 1 — Header

### Components (new files)

```
components/layout/
  Header.tsx        — layout + owns search state (client)
  Logo.tsx          — E square + "era2" (+ ".ai" on md+)
  SearchBar.tsx     — controlled pill input with Search icon
  ThemeToggle.tsx   — round Moon/Sun button (next-themes)
  UserAvatar.tsx    — round "A" avatar button
```

### Header props

```ts
type HeaderProps = {
  onSearchChange?: (value: string) => void;
};
```

- Header owns `search` state, calls `onSearchChange?.(value)` on change.
- Queue passes `onSearchChange` to filter tasks. Chat passes nothing → search is local/inert (non-breaking).
- The old `activeRoute` prop and nav links are removed.

### Layout

```tsx
<header className="flex h-16 items-center gap-2 sm:gap-3 border-b border-form-border bg-era-bg px-4 md:px-6">
  <Logo className="shrink-0" />
  <SearchBar
    value={search}
    onChange={handleChange}
    className="ml-auto w-full min-w-0 max-w-[200px] sm:max-w-[240px] md:max-w-[280px]"
  />
  <ThemeToggle className="shrink-0" />
  <UserAvatar className="shrink-0" />
</header>
```

- `ml-auto` pushes search + controls to the right.
- `min-w-0` lets the search shrink below content width at 320px (no overflow). Placeholder truncates.
- Padding `16px` mobile → `24px` md+ (matches adaptive spec).

### Logo

```tsx
<div className="flex items-center gap-2">
  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-era-accent to-era-accent-2 font-bold text-white">
    E
  </span>
  <span className="font-semibold text-era-fg">era2</span>
  <span className="hidden font-mono text-xs text-era-fg-mute md:inline">.ai</span>
</div>
```

- `.ai` hidden below md (adaptive spec drops it on mobile).

### SearchBar

```tsx
<div className={cn("flex items-center gap-2 rounded-full border border-era-line bg-era-bg-1 px-3 py-2", className)}>
  <Search size={16} className="shrink-0 text-era-fg-mute" />
  <input
    type="text"
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={t("searchPlaceholder")}
    className="min-w-0 flex-1 bg-transparent text-sm text-era-fg outline-none placeholder:text-era-fg-low"
  />
</div>
```

- New i18n key `nav.searchPlaceholder` → «Поиск моделей».

### ThemeToggle (next-themes)

```tsx
"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={t("toggleTheme")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn("flex h-9 w-9 items-center justify-center rounded-full border border-era-line bg-era-bg-1 text-era-fg-mute transition-colors hover:text-era-fg", className)}
    >
      {mounted && !isDark ? <Sun size={18} strokeWidth={1.5} /> : <Moon size={18} strokeWidth={1.5} />}
    </button>
  );
}
```

- `mounted` guard avoids hydration mismatch.
- New i18n key `nav.toggleTheme`.

### UserAvatar

```tsx
<button
  type="button"
  aria-label={t("account")}
  className={cn("flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-700 text-sm font-medium text-white", className)}
>
  A
</button>
```

- New i18n key `nav.account`.

### Theme provider

- Install `next-themes`.
- `components/providers/ThemeProvider.tsx` (client) wraps `next-themes` `ThemeProvider` with `attribute="class"`, `defaultTheme="dark"`, `enableSystem={false}`.
- `app/layout.tsx`: `<html lang="ru" suppressHydrationWarning>`, nesting `NextIntlClientProvider > ThemeProvider > children`.

**Deferred (out of scope):** full light-theme repaint. The toggle switches the `class`, swaps the icon, and persists the choice. Because the UI uses fixed `era-*` dark tokens, the visible palette stays dark until a future theme-aware token pass.

---

## Part 2 — Queue responsive (per adaptive spec)

### Page container (`app/queue/page.tsx`)

```tsx
<section className="mx-auto flex w-full max-w-[1248px] flex-col gap-5 px-4 py-6 md:gap-6 md:px-8 md:py-10 lg:px-16">
```

- Padding `16px` mobile → `32px` md → `64px` lg. Gap `20px` mobile → `24px` md.

### TitleRow

```tsx
<div className="flex flex-col items-start gap-2 md:flex-row md:items-center md:justify-between">
```

- Vertical on mobile (title above button), row on md+.

### StatsBar

```tsx
<div className="grid grid-cols-2 gap-2.5 md:flex md:gap-3">
  {/* each card: md:flex-1 */}
```

- 2×2 grid on mobile, single row on md+.

### Toolbar (chips)

```tsx
<div className="flex gap-2 overflow-x-auto md:gap-3">
```

- Horizontally scrollable filter pills on mobile (no wrap, no clipping). Sort dropdown from the adaptive spec is NOT added (no sort feature exists yet — noted as out of scope).

### TaskCard (layout switch)

Mobile: vertical (thumb + title row, then meta + actions row). Desktop: horizontal (thumb | mid | right).

```tsx
<div className="flex flex-col gap-3 rounded-task border border-era-accent/35 bg-card p-3.5 md:flex-row md:items-center md:gap-4 md:px-4 md:py-[14px]">
  <div className="flex items-center gap-3 md:contents">
    <TaskThumb src={thumbSrc} alt={title} />
    <TaskMid title={title} meta={meta} />
  </div>
  <TaskRight status={status} onDelete={...} />
</div>
```

- `md:contents` flattens the wrapper on desktop so thumb/mid/right are siblings in a row.
- `TaskRight` gains `w-full justify-between md:w-auto md:justify-start` so on mobile the badge + delete sit on their own full-width row, badge left / delete right.

### TaskRight change

```tsx
<div className="flex w-full items-center justify-between md:w-auto md:justify-start gap-3 shrink-0">
```

---

## Part 3 — Chat non-breaking (320px)

`app/chat/page.tsx` + chat components:

- `ChatArea`: `px-4 md:px-6` (was `px-6`).
- Composer section: `px-4 md:px-6`; inner wrapper `w-full max-w-[780px]` (already capped — fluid below).
- `StatusBar`: width becomes `w-[calc(100vw-2rem)] max-w-[332px]` (was fixed `w-[332px]`); positioned `right-4 bottom-44 sm:right-6 sm:bottom-52` so it never overflows at 320px.
- `Header` usage: `<Header />` (no `activeRoute`, no search wiring).

---

## i18n additions (`messages/ru.json`)

```json
"nav": {
  "queue": "Очередь",
  "chat": "Чат",
  "searchPlaceholder": "Поиск моделей",
  "toggleTheme": "Переключить тему",
  "account": "Аккаунт"
}
```

(`nav.queue` / `nav.chat` kept for now even though nav links are removed — harmless; can be cleaned later.)

---

## Constraints

- All comments/JSDoc in English; icons via `lucide-react` props pattern; no inline styles.
- No fixed widths > 320px on mobile; verify no horizontal scroll at 320px.
- Verification: `npx tsc --noEmit`, `npm run lint`, `npm run build` pass; manual check at 320 / 390 / 768 / 1440.
- Commits handled by the user.

---

## Out of Scope

- Full light-theme repaint (theme-aware tokens).
- Sort dropdown on Queue toolbar.
- Exact Figma redesign of Chat mobile (only non-breaking responsiveness).
- Progress row inside mobile task card (no progress data exists).
