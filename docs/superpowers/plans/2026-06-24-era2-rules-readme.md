# Era2 Rules & README Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a `rules/` folder with 6 AI agent rule files and a root `README.md` for the Era2 project.

**Architecture:** Flat `rules/` directory with one focused `.md` file per concern. Each file is self-contained and independently loadable by AI agents. README at root provides project overview and entry point.

**Tech Stack:** Next.js 14 (App Router), TypeScript (strict), Tailwind CSS, ESLint

## Global Constraints

- All code comments and JSDoc: English only
- Next.js: App Router only — no `pages/` directory
- TypeScript: `strict: true`, no `any`
- Tailwind: Era2 design tokens from `era2-design.md` (colors, typography, spacing)
- Breakpoints: 390px mobile, 768px tablet, 1440px desktop
- Font: Geist (sans) + Geist Mono

---

## File Map

| File | Purpose |
|------|---------|
| `rules/index.md` | Navigation index + core principles |
| `rules/typescript.md` | TypeScript rules, naming, forbidden patterns |
| `rules/nextjs.md` | App Router conventions, Server/Client components |
| `rules/tailwind.md` | Era2 token config, class ordering, responsive |
| `rules/architecture.md` | Folder structure, separation of concerns |
| `rules/jsdoc.md` | JSDoc documentation conventions |
| `README.md` | Project overview, stack, getting started |

---

### Task 1: rules/index.md — Navigation & Core Principles

**Files:**
- Create: `rules/index.md`

**Interfaces:**
- Produces: entry point for all other rules files

- [ ] **Step 1: Create `rules/index.md`**

```markdown
# Era2 — AI Agent Rules

This directory contains coding rules for AI agents working on the Era2 project.

## Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS with Era2 design tokens
- **Linting:** ESLint

## Core Principles

1. **TypeScript strict** — no `any`, no implicit types. See [typescript.md](./typescript.md).
2. **Server-first** — default to Server Components, `'use client'` only when required. See [nextjs.md](./nextjs.md).
3. **Token-based styling** — use Era2 design tokens via Tailwind classes, no inline styles. See [tailwind.md](./tailwind.md).
4. **English comments** — all code comments and JSDoc must be written in English. See [jsdoc.md](./jsdoc.md).

## Rules Index

| File | Topic |
|------|-------|
| [typescript.md](./typescript.md) | TypeScript conventions, naming, forbidden patterns |
| [nextjs.md](./nextjs.md) | App Router, Server/Client components, file conventions |
| [tailwind.md](./tailwind.md) | Era2 design tokens, class ordering, responsive design |
| [architecture.md](./architecture.md) | Folder structure, separation of concerns |
| [jsdoc.md](./jsdoc.md) | JSDoc documentation rules |
```

- [ ] **Step 2: Verify file created correctly**

```bash
cat "rules/index.md"
```
Expected: file content printed with no errors.

- [ ] **Step 3: Commit**

```bash
git add rules/index.md
git commit -m "docs: add rules/index.md with navigation and core principles"
```

---

### Task 2: rules/typescript.md — TypeScript Rules

**Files:**
- Create: `rules/typescript.md`

**Interfaces:**
- Consumes: nothing
- Produces: TypeScript naming and type conventions used by all other files

- [ ] **Step 1: Create `rules/typescript.md`**

```markdown
# TypeScript Rules

## Compiler Settings

- `strict: true` is always enabled in `tsconfig.json`
- `noImplicitAny: true` — never rely on implicit `any`
- `strictNullChecks: true` — always handle `null` and `undefined` explicitly

## Forbidden Patterns

```typescript
// FORBIDDEN — never use any
const data: any = fetchData();

// CORRECT — use unknown and narrow the type
const data: unknown = fetchData();
if (typeof data === 'string') { ... }
```

```typescript
// FORBIDDEN — type assertion without validation
const user = response as User;

// CORRECT — validate before asserting or use a type guard
function isUser(val: unknown): val is User {
  return typeof val === 'object' && val !== null && 'id' in val;
}
```

## Type vs Interface

Prefer `type` for component props and data shapes. Use `interface` only when declaration merging is needed.

```typescript
// Preferred
type ButtonProps = {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
};

// Only use interface when extending or merging
interface Theme extends BaseTheme {
  era2: Era2Tokens;
}
```

## Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| Components | PascalCase | `TaskCard`, `StatusBar` |
| Functions / hooks | camelCase | `useTaskQueue`, `formatDate` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_QUEUE_SIZE` |
| Types / type aliases | PascalCase | `TaskStatus`, `ChatMessage` |
| Files (components) | PascalCase | `TaskCard.tsx` |
| Files (utilities) | camelCase | `formatDate.ts` |
| CSS / Tailwind config keys | kebab-case | `era-accent`, `era-bg` |

## Code Comments

- All inline comments must be written in English.
- Comments describe WHY, not WHAT. Well-named identifiers explain what.
- Do not comment obvious code.

```typescript
// FORBIDDEN — explains what, not why
// increment counter by 1
count++;

// CORRECT — explains a non-obvious constraint
// offset by 1 because Figma exports are 1-indexed
const index = figmaIndex - 1;
```
```

- [ ] **Step 2: Verify file**

```bash
cat "rules/typescript.md"
```
Expected: file content printed with no errors.

- [ ] **Step 3: Commit**

```bash
git add rules/typescript.md
git commit -m "docs: add rules/typescript.md with strict TypeScript conventions"
```

---

### Task 3: rules/nextjs.md — Next.js App Router Rules

**Files:**
- Create: `rules/nextjs.md`

**Interfaces:**
- Consumes: folder structure from architecture.md (written in Task 5)
- Produces: App Router conventions referenced by architecture.md

- [ ] **Step 1: Create `rules/nextjs.md`**

```markdown
# Next.js Rules

## Router

This project uses **App Router only** (`app/` directory). The `pages/` directory must not exist.

## Server vs Client Components

Default to **Server Components**. Add `'use client'` only when the component requires:
- React hooks (`useState`, `useEffect`, `useRef`, etc.)
- Browser-only APIs (`window`, `localStorage`, `document`)
- Event listeners
- Third-party libraries that require the client

```typescript
// Server Component (default — no directive needed)
export default async function TaskList() {
  const tasks = await fetchTasks();
  return <ul>{tasks.map(t => <TaskItem key={t.id} task={t} />)}</ul>;
}
```

```typescript
// Client Component — only when necessary
'use client';

import { useState } from 'react';

export function StatusToggle() {
  const [open, setOpen] = useState(false);
  return <button onClick={() => setOpen(o => !o)}>Toggle</button>;
}
```

## App Router File Conventions

| File | Purpose |
|------|---------|
| `page.tsx` | Route UI — must export a default component |
| `layout.tsx` | Shared layout for a route segment |
| `loading.tsx` | Suspense fallback for the route |
| `error.tsx` | Error boundary — must be a Client Component |
| `not-found.tsx` | 404 UI for the segment |

```
app/
  layout.tsx          ← root layout (html, body, fonts)
  page.tsx            ← home route
  (queue)/
    page.tsx          ← /queue route
    loading.tsx
    error.tsx
  (chat)/
    page.tsx          ← /chat route
```

## Images

Always use `next/image` instead of `<img>`. Set explicit `width` and `height` or use `fill` with a positioned parent.

```typescript
import Image from 'next/image';

// Correct
<Image src="/thumb.png" alt="Task thumbnail" width={56} height={56} />
```

## Fonts

Load fonts via `next/font` in the root `layout.tsx`. Do not use `@import` in CSS.

```typescript
import { Geist, Geist_Mono } from 'next/font/google';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });
```
```

- [ ] **Step 2: Verify file**

```bash
cat "rules/nextjs.md"
```
Expected: file content printed with no errors.

- [ ] **Step 3: Commit**

```bash
git add rules/nextjs.md
git commit -m "docs: add rules/nextjs.md with App Router conventions"
```

---

### Task 4: rules/tailwind.md — Tailwind & Era2 Token Rules

**Files:**
- Create: `rules/tailwind.md`

**Interfaces:**
- Produces: Era2 token names used in architecture.md and README.md

- [ ] **Step 1: Create `rules/tailwind.md`**

```markdown
# Tailwind CSS Rules

## Era2 Design Tokens

All Era2 color tokens must be registered in `tailwind.config.ts` under `theme.extend.colors`.

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Raw palette
        'era-bg':          '#0E0B0A',
        'era-bg-1':        '#141110',
        'era-bg-2':        '#1A1614',
        'era-bg-3':        '#221C19',
        'era-line':        '#2A221E',
        'era-fg':          '#F6EFE9',
        'era-fg-dim':      '#C8BEB6',
        'era-fg-mute':     '#8A7F78',
        'era-fg-low':      '#5A504A',
        'era-accent':      '#E85420',
        'era-accent-2':    '#FF7A3D',
        'era-accent-soft': '#3A1A0A',
        'era-accent-hi':   '#FFB27A',
        // Semantic
        'core-bg':         '#0E0C0C',
        'core-fg':         '#F7EEE8',
        'card':            '#141110',
        'primary':         '#E95220',
        'muted-fg':        '#8C7F78',
        'accent-bg':       '#39180A',
        'accent-fg':       '#FF743D',
        'destructive':     '#FF5F57',
        'form-border':     '#2D2420',
        'form-input':      '#2D2420',
      },
      fontFamily: {
        sans: ['var(--font-geist)', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      borderRadius: {
        task:   '16px',
        thumb:  '12px',
        sw:     '14px',
        status: '18px',
      },
    },
  },
  plugins: [],
};

export default config;
```

## No Inline Styles

```tsx
// FORBIDDEN
<div style={{ backgroundColor: '#0E0B0A', color: '#F6EFE9' }}>

// CORRECT
<div className="bg-era-bg text-era-fg">
```

## Responsive Design (Mobile-First)

Apply base styles for mobile (390px), then override with breakpoint prefixes:

```tsx
<div className="px-4 md:px-8 lg:px-16">
  {/* 16px mobile → 32px tablet → 64px desktop */}
</div>
```

| Prefix | Breakpoint |
|--------|-----------|
| (none) | 390px — mobile |
| `md:`  | 768px — tablet |
| `lg:`  | 1440px — desktop |

## Class Ordering

Order Tailwind classes consistently:

1. Layout: `flex`, `grid`, `block`, `hidden`
2. Position: `relative`, `absolute`, `fixed`
3. Sizing: `w-*`, `h-*`, `min-*`, `max-*`
4. Spacing: `p-*`, `m-*`, `gap-*`
5. Typography: `text-*`, `font-*`, `leading-*`, `tracking-*`
6. Color: `bg-*`, `text-*`, `border-*`
7. Border: `rounded-*`, `border`, `border-*`
8. Effects: `shadow-*`, `opacity-*`, `ring-*`
9. Transitions: `transition-*`, `duration-*`

Use [prettier-plugin-tailwindcss](https://github.com/tailwindlabs/prettier-plugin-tailwindcss) to enforce ordering automatically.
```

- [ ] **Step 2: Verify file**

```bash
cat "rules/tailwind.md"
```
Expected: file content printed with no errors.

- [ ] **Step 3: Commit**

```bash
git add rules/tailwind.md
git commit -m "docs: add rules/tailwind.md with Era2 token config and class conventions"
```

---

### Task 5: rules/architecture.md — Folder Structure Rules

**Files:**
- Create: `rules/architecture.md`

**Interfaces:**
- Consumes: App Router conventions from nextjs.md (Task 3)
- Produces: canonical folder structure used in README.md (Task 7)

- [ ] **Step 1: Create `rules/architecture.md`**

```markdown
# Architecture Rules

## Folder Structure

```
era2/
├── app/                        ← Next.js App Router routes
│   ├── layout.tsx              ← root layout: fonts, body, theme
│   ├── page.tsx                ← home / redirect
│   ├── (queue)/
│   │   ├── page.tsx            ← Queue screen
│   │   ├── loading.tsx
│   │   └── error.tsx
│   └── (chat)/
│       ├── page.tsx            ← Chat + Status screen
│       ├── loading.tsx
│       └── error.tsx
├── components/
│   ├── ui/                     ← primitive, reusable components
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   └── Input.tsx
│   └── layout/                 ← structural components
│       └── Header.tsx
├── lib/                        ← utilities and helpers
│   └── utils.ts
├── types/                      ← shared TypeScript types
│   └── index.ts
├── rules/                      ← AI agent rules (this directory)
├── public/                     ← static assets
├── tailwind.config.ts
├── tsconfig.json
└── README.md
```

## Component Rules

- One component per file.
- File name matches the exported component name: `TaskCard.tsx` exports `TaskCard`.
- Co-locate component-specific types in the same file unless shared across 3+ components.

```typescript
// TaskCard.tsx
type TaskCardProps = {
  id: string;
  title: string;
  status: 'queued' | 'processing' | 'done' | 'error';
};

export function TaskCard({ id, title, status }: TaskCardProps) { ... }
```

## Barrel Exports

Avoid `index.ts` barrel re-exports unless a directory has 5+ components that are always imported together. Direct imports are easier to trace.

```typescript
// AVOID — unless the directory has many components
// components/ui/index.ts
export { Button } from './Button';
export { Badge } from './Badge';

// PREFER — direct import
import { Button } from '@/components/ui/Button';
```

## Separation of Concerns

| Layer | Responsibility |
|-------|---------------|
| `app/` | Routing, data fetching, page composition |
| `components/ui/` | Stateless, reusable primitives |
| `components/layout/` | Structural layout (Header, wrappers) |
| `lib/` | Pure functions, helpers, no React |
| `types/` | Shared type definitions only |

Data fetching belongs in `app/` pages or layouts (Server Components). UI components receive data as props — they do not fetch.
```

- [ ] **Step 2: Verify file**

```bash
cat "rules/architecture.md"
```
Expected: file content printed with no errors.

- [ ] **Step 3: Commit**

```bash
git add rules/architecture.md
git commit -m "docs: add rules/architecture.md with folder structure and component rules"
```

---

### Task 6: rules/jsdoc.md — JSDoc Documentation Rules

**Files:**
- Create: `rules/jsdoc.md`

**Interfaces:**
- Consumes: TypeScript type conventions from typescript.md (Task 2)
- Produces: JSDoc format used across all source files

- [ ] **Step 1: Create `rules/jsdoc.md`**

```markdown
# JSDoc Rules

## Mandatory Coverage

JSDoc is required for:
- All exported functions
- All custom React hooks
- All utility functions in `lib/`
- All shared types in `types/`

JSDoc is optional for:
- Internal helper functions used in one place
- React components (props type already documents the interface)

## Language

All JSDoc text must be written in **English only**. This applies to descriptions, `@param` labels, `@returns` text, and `@example` comments.

## Required Tags

```typescript
/**
 * Formats a task status into a human-readable label.
 *
 * @param status - The task status value from the queue API.
 * @returns A display string for the given status.
 */
export function formatTaskStatus(status: TaskStatus): string { ... }
```

## Optional Tags

Use `@throws` when a function can throw, `@example` when usage is non-obvious.

```typescript
/**
 * Fetches the task queue from the API.
 *
 * @returns An array of tasks ordered by creation date (oldest first).
 * @throws {Error} When the network request fails or returns a non-2xx status.
 * @example
 * const tasks = await fetchTaskQueue();
 * console.log(tasks[0].status); // 'queued'
 */
export async function fetchTaskQueue(): Promise<Task[]> { ... }
```

## Custom Hook Template

```typescript
/**
 * Manages the open/close state of the status bar.
 *
 * @returns An object with `isOpen` state and `toggle` handler.
 */
export function useStatusBar(): { isOpen: boolean; toggle: () => void } {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = useCallback(() => setIsOpen(o => !o), []);
  return { isOpen, toggle };
}
```

## Shared Type Template

```typescript
/**
 * Represents a single task in the generation queue.
 */
export type Task = {
  /** Unique identifier for the task. */
  id: string;
  /** Display title shown in the queue list. */
  title: string;
  /** Current processing status. */
  status: 'queued' | 'processing' | 'done' | 'error';
  /** ISO 8601 timestamp of when the task was created. */
  createdAt: string;
};
```

## What NOT to Write

```typescript
// FORBIDDEN — describes what, not why (code already shows this)
/**
 * Returns the sum of a and b.
 * @param a - first number
 * @param b - second number
 * @returns sum of a and b
 */
function add(a: number, b: number): number { return a + b; }

// FORBIDDEN — non-English text
/**
 * Возвращает статус задачи.
 */
```
```

- [ ] **Step 2: Verify file**

```bash
cat "rules/jsdoc.md"
```
Expected: file content printed with no errors.

- [ ] **Step 3: Commit**

```bash
git add rules/jsdoc.md
git commit -m "docs: add rules/jsdoc.md with mandatory JSDoc conventions"
```

---

### Task 7: README.md — Project Overview

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: folder structure from architecture.md (Task 5), Era2 token names from tailwind.md (Task 4)

- [ ] **Step 1: Create `README.md`**

```markdown
# Era2

> Test assignment — pixel-perfect implementation of a Figma design system with Queue and Chat+Status screens.

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Next.js | 14 | Framework (App Router) |
| TypeScript | 5 | Type safety (`strict: true`) |
| Tailwind CSS | 3 | Utility-first styling with Era2 tokens |
| ESLint | 8 | Code linting |
| Geist | — | Primary font (sans + mono) |

## Pages

| Route | Description |
|-------|-------------|
| `/` | Redirect to queue |
| `/queue` | Task queue — header, stats bar, toolbar, task list |
| `/chat` | Chat + Status — message history, composer, floating status bar |

## Design System

Era2 uses a dark-first design system with custom color tokens, typography scale, and spacing rules defined in Figma.

- **Colors:** `era-bg`, `era-fg`, `era-accent`, `era-line` and semantic aliases
- **Font:** Geist 400/500/600 + Geist Mono 400
- **Breakpoints:** 390px · 768px · 1440px

See [`era2-design.md`](./era2-design.md) for the full token reference.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
app/             ← routes (App Router)
components/
  ui/            ← reusable primitives
  layout/        ← structural components (Header)
lib/             ← pure utilities
types/           ← shared TypeScript types
rules/           ← AI agent coding rules
public/          ← static assets
```

See [`rules/`](./rules/index.md) for AI agent coding conventions.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run TypeScript compiler check |
```

- [ ] **Step 2: Verify file**

```bash
cat README.md
```
Expected: file content printed with no errors.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: add README.md with project overview and getting started"
```

---

## Self-Review

**Spec coverage:**
- ✅ `rules/` folder with 6 `.md` files (index, typescript, nextjs, tailwind, architecture, jsdoc)
- ✅ README.md with project overview, stack, pages, design tokens, getting started, structure
- ✅ English-only comments rule in typescript.md and jsdoc.md
- ✅ App Router only (nextjs.md)
- ✅ Era2 tokens in tailwind.md with full `tailwind.config.ts`
- ✅ JSDoc templates for functions, hooks, types

**No placeholders found.**

**Type consistency:** No cross-task type dependencies in this plan (documentation only). The `Task` type in jsdoc.md is a template example, not a real implementation dependency.
