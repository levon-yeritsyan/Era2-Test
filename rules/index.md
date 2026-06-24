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
