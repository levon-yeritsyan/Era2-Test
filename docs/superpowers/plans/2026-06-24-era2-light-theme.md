# Era2 Light Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Make the Era2 palette theme-aware so the existing theme toggle visibly repaints the app between a dark (canon) and a new light theme.

**Architecture:** Move color hex values into theme-scoped CSS variables (`:root`/`.dark` = dark, `.light` = light). `@theme inline` references those vars via `var()`, so every `bg-era-*` / `text-era-*` utility resolves dynamically per the `class` next-themes sets on `<html>`. Non-color tokens (spacing, fonts, radius) stay static. One hardcoded color (Badge error bg) is tokenized.

**Tech Stack:** Tailwind v4, next-themes (already wired)

## Global Constraints

- Keep dark theme values byte-identical to current (no visual change in dark mode)
- Accent orange stays the same in both themes (brand)
- Comments in English; no inline styles
- Commits handled by the user
- Verify: `npx tsc --noEmit`, `npm run lint`, `npm run build`, plus Playwright light/dark screenshots

## Proposed Light Palette

| Token | Dark (current) | Light (new) |
|-------|----------------|-------------|
| era-bg | #0E0B0A | #FAF7F5 |
| era-bg-1 | #141110 | #FFFFFF |
| era-bg-2 | #1A1614 | #F3EDE9 |
| era-bg-3 | #221C19 | #E9E1DB |
| era-line | #2A221E | #E4DAD3 |
| era-fg | #F6EFE9 | #1B1512 |
| era-fg-dim | #C8BEB6 | #4A413B |
| era-fg-mute | #8A7F78 | #786E66 |
| era-fg-low | #5A504A | #A89C92 |
| era-accent | #E85420 | #E85420 |
| era-accent-2 | #FF7A3D | #C7431A |
| era-accent-soft | #3A1A0A | #FCE7DB |
| era-accent-hi | #FFB27A | #B8410F |
| era-danger-soft (new) | #2A0A0A | #FCE5E4 |
| core-bg | #0E0C0C | #FAF7F5 |
| core-fg | #F7EEE8 | #1B1512 |
| card | #141110 | #FFFFFF |
| primary | #E95220 | #E95220 |
| muted-fg | #8C7F78 | #786E66 |
| accent-bg | #39180A | #FCE7DB |
| accent-fg | #FF743D | #C7431A |
| destructive | #FF5F57 | #DC2B26 |
| form-border | #2D2420 | #E4DAD3 |
| form-input | #2D2420 | #FFFFFF |

---

### Task 1: Theme-aware tokens in globals.css

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1:** Replace `app/globals.css` with the theme-var structure

```css
@import "tailwindcss";

/* Class-based dark variant (driven by next-themes `class` on <html>) */
@custom-variant dark (&:where(.dark, .dark *));

/* ─── Era2 color values per theme ─── */
/* Dark is the default (also applied before next-themes hydrates). */
:root,
.dark {
  --era-bg: #0e0b0a;
  --era-bg-1: #141110;
  --era-bg-2: #1a1614;
  --era-bg-3: #221c19;
  --era-line: #2a221e;
  --era-fg: #f6efe9;
  --era-fg-dim: #c8beb6;
  --era-fg-mute: #8a7f78;
  --era-fg-low: #5a504a;
  --era-accent: #e85420;
  --era-accent-2: #ff7a3d;
  --era-accent-soft: #3a1a0a;
  --era-accent-hi: #ffb27a;
  --era-danger-soft: #2a0a0a;

  --core-bg: #0e0c0c;
  --core-fg: #f7eee8;
  --card: #141110;
  --primary: #e95220;
  --muted-fg: #8c7f78;
  --accent-bg: #39180a;
  --accent-fg: #ff743d;
  --destructive: #ff5f57;
  --form-border: #2d2420;
  --form-input: #2d2420;
}

.light {
  --era-bg: #faf7f5;
  --era-bg-1: #ffffff;
  --era-bg-2: #f3ede9;
  --era-bg-3: #e9e1db;
  --era-line: #e4dad3;
  --era-fg: #1b1512;
  --era-fg-dim: #4a413b;
  --era-fg-mute: #786e66;
  --era-fg-low: #a89c92;
  --era-accent: #e85420;
  --era-accent-2: #c7431a;
  --era-accent-soft: #fce7db;
  --era-accent-hi: #b8410f;
  --era-danger-soft: #fce5e4;

  --core-bg: #faf7f5;
  --core-fg: #1b1512;
  --card: #ffffff;
  --primary: #e95220;
  --muted-fg: #786e66;
  --accent-bg: #fce7db;
  --accent-fg: #c7431a;
  --destructive: #dc2b26;
  --form-border: #e4dad3;
  --form-input: #ffffff;
}

/* ─── Era2 Design Tokens ─── */
@theme inline {
  /* ── Breakpoints ── */
  --breakpoint-md: 768px;
  --breakpoint-lg: 1440px;

  /* ── Colors (reference theme vars so utilities switch by theme) ── */
  --color-era-bg: var(--era-bg);
  --color-era-bg-1: var(--era-bg-1);
  --color-era-bg-2: var(--era-bg-2);
  --color-era-bg-3: var(--era-bg-3);
  --color-era-line: var(--era-line);
  --color-era-fg: var(--era-fg);
  --color-era-fg-dim: var(--era-fg-dim);
  --color-era-fg-mute: var(--era-fg-mute);
  --color-era-fg-low: var(--era-fg-low);
  --color-era-accent: var(--era-accent);
  --color-era-accent-2: var(--era-accent-2);
  --color-era-accent-soft: var(--era-accent-soft);
  --color-era-accent-hi: var(--era-accent-hi);
  --color-era-danger-soft: var(--era-danger-soft);

  /* ── Semantic color aliases ── */
  --color-core-bg: var(--core-bg);
  --color-core-fg: var(--core-fg);
  --color-card: var(--card);
  --color-primary: var(--primary);
  --color-muted-fg: var(--muted-fg);
  --color-accent-bg: var(--accent-bg);
  --color-accent-fg: var(--accent-fg);
  --color-destructive: var(--destructive);
  --color-form-border: var(--form-border);
  --color-form-input: var(--form-input);

  /* ── Fonts ── */
  --font-sans: var(--font-geist-sans), sans-serif;
  --font-mono: var(--font-geist-mono), monospace;

  /* ── Font sizes (from Figma typography scale) ── */
  --font-size-display-1: 72px;
  --font-size-display-2: 48px;
  --font-size-h3: 24px;
  --font-size-h4: 20px;
  --font-size-base: 16px;
  --font-size-sm: 14px;

  /* ── Line heights ── */
  --line-height-display-1: 98%;
  --line-height-display-2: 102%;
  --line-height-h3: 120%;
  --line-height-h4: 130%;
  --line-height-base: 150%;
  --line-height-sm: 145%;
  --line-height-label: 120%;
  --line-height-mono: 140%;

  /* ── Letter spacing ── */
  --letter-spacing-display-1: -0.035em;
  --letter-spacing-display-2: -0.03em;
  --letter-spacing-h3: -0.015em;
  --letter-spacing-h4: -0.01em;

  /* ── Spacing tokens (from Figma layout) ── */
  --spacing-section-padding: 64px;
  --spacing-section-gap: 48px;
  --spacing-header-h: 24px;
  --spacing-task-v: 14px;
  --spacing-task-h: 16px;
  --spacing-task-gap: 16px;
  --spacing-input-t: 14px;
  --spacing-input-h: 16px;
  --spacing-input-b: 12px;
  --spacing-input-gap: 10px;
  --spacing-chat-gap: 20px;

  /* ── Border radius tokens ── */
  --radius-task: 16px;
  --radius-thumb: 12px;
  --radius-sw: 14px;
  --radius-status: 18px;
}

body {
  background-color: var(--color-era-bg);
  color: var(--color-era-fg);
  font-family: var(--font-sans);
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 2: Tokenize Badge error background

**Files:**
- Modify: `components/ui/Badge.tsx`

- [ ] **Step 1:** Change the `error` entry in `STATUS_STYLES`

From:
```ts
  error: "bg-[#2A0A0A] text-destructive border-destructive/35",
```
To:
```ts
  error: "bg-era-danger-soft text-destructive border-destructive/35",
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`

---

### Task 3: Final verification

- [ ] **Step 1:** `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`
Expected: all pass.

- [ ] **Step 2:** Playwright — toggle to light, screenshot `/queue` and `/chat`; toggle back to dark, confirm dark unchanged. Confirm text contrast is readable in light.

---

## Self-Review

**Spec coverage:**
- ✅ Theme-aware color tokens (Task 1)
- ✅ Light palette defined; dark values unchanged (Task 1)
- ✅ Toggle already wired (next-themes) — now produces visible repaint
- ✅ Hardcoded Badge error bg tokenized (Task 2)

**Notes / out of scope:**
- `TaskThumb` gradient and `StatusBar` shadow stay hardcoded (decorative; acceptable on light).
- Light palette is a proposal (no Figma light spec) — tweak values in `globals.css` `.light` block once the reference file arrives.
