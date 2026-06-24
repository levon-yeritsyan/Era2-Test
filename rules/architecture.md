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
│   └── utils/                  ← one file per concern (cn, date, ...)
│       ├── cn.ts
│       └── date.ts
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
