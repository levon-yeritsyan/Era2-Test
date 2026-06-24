# Era2

> Test assignment — pixel-accurate implementation of a Figma design system with Queue and Chat + Status screens.

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Next.js | 16 | Framework (App Router, Turbopack) |
| React | 19 | UI library |
| TypeScript | 5 | Type safety (`strict: true`) |
| Tailwind CSS | 4 | CSS-first styling (`@theme` tokens, no config file) |
| next-intl | 4 | Internationalization (Russian locale) |
| next-themes | 0.4 | Dark / light theme switching |
| lucide-react | 1 | Icon set |
| date-fns | 4 | Time formatting |
| ESLint | 9 | Linting (flat config) |
| Geist | — | Primary font (sans + mono) |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Redirects to `/queue` |
| `/queue` | Task queue — header, stats, filter chips, live task list with per-task context menu |
| `/chat` | Chat + Status — model selector, message history, generation status bar, tabbed composer |

## Features

- **Themes** — dark (default) and light, toggled in the header via `next-themes`; all colors are theme-aware tokens.
- **Responsive** — fluid from 320px through tablet (768px) to desktop (1440px).
- **Localized** — all copy lives in `messages/ru.json` (ICU plurals included).
- **Queue** — filterable task list; each task has a context menu (cancel, retry in place, duplicate, delete with undo, copy prompt, …).
- **Chat** — working send with a delayed auto-reply, persisted to `sessionStorage`; a model selector synced between the chat header and the composer.
- **Status bar** — three states (collapsed / single / multiple) fed by the queue tasks; on mobile it docks above the composer and expands upward.
- **Scrollable rows** — horizontally scrollable chip/tab rows hide the scrollbar and show directional edge fades only toward scrollable content (`ScrollFade`).

## Design System

Era2 uses a dark-first design system with custom color tokens, a typography scale, and spacing rules defined in Figma. Tokens are declared CSS-first in [`app/globals.css`](./app/globals.css) — per-theme values under `:root,.dark` / `.light`, exposed to utilities through `@theme inline` (Tailwind v4, no `tailwind.config.ts`).

- **Colors:** `era-bg`, `era-fg`, `era-accent`, `era-line`, `secondary`, status colors, and semantic aliases
- **Font:** Geist 400/500/600 + Geist Mono 400
- **Breakpoints:** `md` 768px · `lg` 1440px (layout works from 320px)

See [`era2-design.md`](./era2-design.md) for the full token reference.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
app/                ← routes (App Router) + globals.css
components/
  chat/             ← chat area, composer, model select, status bar
  queue/            ← task card, thumb, progress, filter toolbar, context menu
  layout/           ← header, search, account menu, theme toggle, logo
  ui/               ← reusable primitives (Button, Badge, ScrollFade)
  providers/        ← context providers (theme, intl)
i18n/               ← next-intl request config
messages/           ← locale strings (ru.json)
lib/
  mockData.ts       ← mock tasks / messages / models / user
  utils/            ← pure helpers (cn, date)
types/              ← shared TypeScript types
rules/              ← AI agent coding rules
public/             ← static assets
```

See [`rules/`](./rules/index.md) for AI agent coding conventions.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server (port 3000) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Type-check without emitting |
