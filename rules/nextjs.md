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

## Icons

Use [`lucide-react`](https://lucide.dev) for all icons. Do not hand-write inline `<svg>` markup.

```tsx
import { X, ArrowUp } from "lucide-react";

<X size={20} strokeWidth={1.5} />
<ArrowUp size={16} strokeWidth={2} />
```

- Import icons by name (tree-shakeable — only imported icons are bundled).
- Size icons with the `size` prop; control weight with `strokeWidth`.
- Color is inherited from `currentColor` — set it with a Tailwind text color class on the icon or its parent.

## Fonts

Load fonts via `next/font` in the root `layout.tsx`. Do not use `@import` in CSS.

```typescript
import { Geist, Geist_Mono } from 'next/font/google';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' });
```
