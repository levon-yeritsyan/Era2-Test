# Era2 — Rules & README Design Spec

> Date: 2026-06-24
> Project: Era2 (test assignment)
> Stack: Next.js (App Router) + TypeScript + Tailwind CSS + ESLint

---

## Scope

Create:
1. `rules/` folder — AI agent rules (6 `.md` files)
2. `README.md` — project overview

---

## 1. Rules Folder Structure

```
rules/
  index.md          — navigation, general principles, stack overview
  typescript.md     — strict TypeScript, naming conventions, forbidden patterns
  nextjs.md         — App Router patterns, Server/Client components, file structure
  tailwind.md       — Era2 design tokens config, class conventions, mobile-first
  architecture.md   — folder structure, separation of concerns, co-location
  jsdoc.md          — JSDoc documentation rules (mandatory for all public APIs)
```

### File Content Specs

**index.md**
- Project stack summary
- Links to each rules file
- 3-4 core principles (TypeScript strict, App Router, dark theme tokens, English comments)

**typescript.md**
- `strict: true` always enabled
- No `any` — use `unknown` + type narrowing
- `type` preferred over `interface` for props
- Naming: PascalCase components, camelCase functions/variables, SCREAMING_SNAKE constants
- All code comments and JSDoc in English only

**nextjs.md**
- Default to Server Components; add `'use client'` only when required (interactivity, browser APIs, hooks)
- App Router file conventions: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`
- Route groups with `(groupName)` for layout organization
- No `pages/` directory — App Router only
- Image optimization via `next/image`

**tailwind.md**
- Era2 tokens configured in `tailwind.config.ts`: `era-bg`, `era-fg`, `era-accent`, etc.
- No inline styles (`style={{}}`) — use Tailwind classes
- Mobile-first responsive: `base → sm → md → lg`
- Breakpoints: 390px (mobile), 768px (tablet), 1440px (desktop)
- Class ordering: layout → spacing → typography → color → effects

**architecture.md**
- Folder structure:
  ```
  app/              — routes (App Router)
  components/       — reusable UI components
    ui/             — primitive components (button, input, badge)
    layout/         — header, wrapper components
  lib/              — utilities, helpers
  types/            — shared TypeScript types
  rules/            — AI agent rules
  public/           — static assets
  ```
- One component per file
- Co-locate component-specific styles and types with the component
- No barrel exports (`index.ts`) unless justified

**jsdoc.md**
- Mandatory for: all exported functions, custom hooks, utility functions, React components
- Required tags: `@param`, `@returns`
- Optional but encouraged: `@throws`, `@example`
- All JSDoc text in English only
- No redundant comments — describe WHY, not WHAT
- Template for React components and custom hooks

---

## 2. README.md Structure

```markdown
# Era2

> Test assignment — implementation of Figma design (Queue + Chat + Status)

## Tech Stack
Next.js 14 (App Router) · TypeScript · Tailwind CSS · ESLint

## Pages
- **Foundations** — design tokens (colors, typography, sizes)
- **Queue** — task queue screen with header, stats, toolbar, task list
- **Chat + Status** — chat screen with composer, tabs, input card, floating status bar

## Design Tokens
See `era2-design.md` for full color palette, typography, and spacing tokens.

## Getting Started
npm install
npm run dev

## Project Structure
[folder tree]
```

---

## Constraints

- All code comments and JSDoc: English only
- Conversation language: Russian/Armenian
- No Pages Router — App Router only
- No `any` in TypeScript
- All Era2 color tokens registered in `tailwind.config.ts`
