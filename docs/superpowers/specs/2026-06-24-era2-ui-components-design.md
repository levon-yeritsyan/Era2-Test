# Era2 — UI Components Design Spec

> Date: 2026-06-24
> Stack: Next.js 16 (App Router) · TypeScript strict · Tailwind CSS v4 · Geist font
> Source: era2-design.md + era2-structure.md (Figma exact values)

---

## Global Constraints

- All code comments and JSDoc: English only
- No `any`, no inline styles — Tailwind classes only
- Era2 tokens from `app/globals.css` (`bg-era-bg`, `text-era-fg`, etc.)
- Tailwind breakpoints: base = mobile, `md:` = 768px, `lg:` = 1440px
- Font: Geist sans + Geist Mono via CSS variables
- All components: Server Components by default; `'use client'` only when state/events needed
- JSDoc required on all exported components and functions

---

## File Map

```
components/
├── ui/
│   ├── Badge.tsx
│   └── Button.tsx
├── layout/
│   └── Header.tsx
├── queue/
│   ├── TitleRow.tsx
│   ├── StatsBar.tsx
│   ├── Toolbar.tsx
│   ├── TaskThumb.tsx
│   ├── TaskMid.tsx
│   ├── TaskRight.tsx
│   ├── TaskCard.tsx
│   └── TaskList.tsx
└── chat/
    ├── ChatMessage.tsx
    ├── ChatArea.tsx
    ├── ComposerTabs.tsx
    ├── InputCard.tsx
    ├── StatusBarItem.tsx
    └── StatusBar.tsx
```

---

## 1. Primitive Components

### Badge

**File:** `components/ui/Badge.tsx`

**Purpose:** Displays a task status label with color-coded styling.

**Props:**
```typescript
type BadgeProps = {
  status: 'queued' | 'processing' | 'done' | 'error';
};
```

**Visual spec:**
- Layout: inline-flex, items-center, gap-1.5, px-2 py-0.5
- Font: text-sm (14px), font-medium, font-mono
- Border-radius: rounded-full
- Colors per status:
  - `queued` → bg-era-bg-2, text-era-fg-mute, border-era-line
  - `processing` → bg-era-accent-soft, text-era-accent-2, border-era-accent/35
  - `done` → bg-era-bg-2, text-era-fg-dim, border-era-line
  - `error` → bg-[#2A0A0A], text-destructive, border-destructive/35
- Border: 1px solid
- Dot indicator: 6×6 rounded-full, same color as text

---

### Button

**File:** `components/ui/Button.tsx`

**Purpose:** Reusable button with primary and ghost variants.

**Props:**
```typescript
type ButtonProps = {
  variant?: 'primary' | 'ghost';
  size?: 'sm' | 'md';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};
```

**Visual spec:**
- Base: inline-flex items-center gap-2, font-medium, transition-colors, rounded-full
- `primary`: bg-primary text-white hover:bg-primary/90, px-4 py-2
- `ghost`: bg-transparent text-era-fg-dim border border-era-line hover:bg-era-bg-2 hover:text-era-fg, px-3 py-1.5
- `sm`: text-sm, `md`: text-base
- disabled: opacity-40 cursor-not-allowed

---

## 2. Layout Components

### Header

**File:** `components/layout/Header.tsx`

**Purpose:** Shared navigation bar at the top of Queue and Chat pages.

**Figma spec:**
- Width: fill (100%)
- Height: 64px fixed
- Padding: 0 24px (horizontal)
- Background: era/bg `#0E0B0A`
- Border-bottom: 1px solid form/border `#2D2420`
- Layout: flex, justify-between, items-center

**Props:**
```typescript
type HeaderProps = {
  activeRoute: 'queue' | 'chat';
};
```

**Visual spec:**
- Left: Era2 logo / wordmark (text or SVG)
- Right: nav links — "Queue" and "Chat" — with active state highlighted in era-accent
- Active link: text-era-accent font-medium
- Inactive link: text-era-fg-mute hover:text-era-fg
- Height: h-16 (64px), border-b border-form-border
- Background: bg-era-bg
- Padding: px-6 (24px)

---

## 3. Queue Components

### TitleRow

**File:** `components/queue/TitleRow.tsx`

**Purpose:** Page heading row with title and a "Clear done" action button.

**Figma spec:**
- Layout: Horizontal, Fill (1120px), Hug (63px), justify-between

**Props:**
```typescript
type TitleRowProps = {
  onClearDone?: () => void;
};
```

**Visual spec:**
- Left: "Queue" — text-[72px] font-semibold tracking-[-0.035em] text-era-fg (Display/H1)
- Right: Button variant="ghost" size="sm" — "Clear done"
- Container: flex justify-between items-center w-full

---

### StatsBar

**File:** `components/queue/StatsBar.tsx`

**Purpose:** Horizontal row of 4 stat counters (queued / processing / done / error).

**Figma spec:**
- Layout: Horizontal, Fill (1120px), Hug (93px), Gap: 12px

**Props:**
```typescript
type StatsBarProps = {
  queued: number;
  processing: number;
  done: number;
  error: number;
};
```

**Visual spec:**
- 4 stat cards side by side, gap-3
- Each card: flex-1, bg-era-bg-1, border border-era-line, rounded-task (16px), p-4
- Label: text-sm text-era-fg-mute
- Value: text-[24px] font-semibold text-era-fg (Heading/H3)
- `processing` value: text-era-accent-2
- `error` value: text-destructive

---

### Toolbar

**File:** `components/queue/Toolbar.tsx`

**Purpose:** Filter/toggle bar above the task list.

**Figma spec:**
- Layout: Horizontal, Fill (1120px), Hug (34px), Gap: 12px

**Props:**
```typescript
type ToolbarProps = {
  activeFilter: 'all' | 'queued' | 'processing' | 'done' | 'error';
  onFilterChange: (filter: ToolbarProps['activeFilter']) => void;
};
```

**Visual spec:**
- Row of filter pills: "All", "Queued", "Processing", "Done", "Error"
- Active pill: bg-era-accent-soft text-era-accent-2 border border-era-accent/35 rounded-full px-3 py-1 text-sm
- Inactive pill: text-era-fg-mute hover:text-era-fg rounded-full px-3 py-1 text-sm
- `'use client'` — contains interactive state

---

### TaskThumb

**File:** `components/queue/TaskThumb.tsx`

**Purpose:** 56×56 thumbnail with gradient background, representing the task preview image.

**Figma spec:**
- Size: 56×56px fixed
- Border-radius: 12px (rounded-thumb)
- Background: Linear Gradient `#3B1A0A` → `#1A1614`

**Props:**
```typescript
type TaskThumbProps = {
  src?: string;
  alt: string;
};
```

**Visual spec:**
- Container: w-14 h-14 rounded-thumb overflow-hidden shrink-0
- If `src`: render `<Image>` filling the container
- If no `src`: show gradient bg only (`bg-gradient-to-br from-[#3B1A0A] to-[#1A1614]`)

---

### TaskMid

**File:** `components/queue/TaskMid.tsx`

**Purpose:** Central column of a task card — title + metadata row.

**Figma spec:**
- Layout: Vertical, Fill (831px), Hug (61px), Gap: 7px

**Props:**
```typescript
type TaskMidProps = {
  title: string;
  meta: string; // e.g. "2 min ago · 1024×1024"
};
```

**Visual spec:**
- Container: flex flex-col gap-[7px] flex-1 min-w-0
- Title: text-base font-medium text-era-fg truncate (Body/Base)
- Meta: text-sm text-era-fg-mute truncate (Body/Small)

---

### TaskRight

**File:** `components/queue/TaskRight.tsx`

**Purpose:** Right column of a task card — status badge + action buttons.

**Figma spec:**
- Layout: Horizontal, Hug (169px), Hug (32px), Gap: 12px

**Props:**
```typescript
type TaskRightProps = {
  status: 'queued' | 'processing' | 'done' | 'error';
  onDelete?: () => void;
};
```

**Visual spec:**
- Container: flex items-center gap-3 shrink-0
- Badge component with the task status
- Delete/cancel icon button: text-era-fg-low hover:text-destructive, 20×20

---

### TaskCard

**File:** `components/queue/TaskCard.tsx`

**Purpose:** Single task row — assembles Thumb + Mid + Right.

**Figma spec:**
- Layout: Horizontal, Fill (1120px), Hug (89px)
- Border-radius: 16px (rounded-task)
- Border: 1px solid era/accent at 35% opacity
- Padding: T14 R16 B14 L16 (py-[14px] px-4)
- Gap: 16px
- Background: card/card `#141110`

**Props:**
```typescript
type TaskCardProps = {
  id: string;
  title: string;
  meta: string;
  status: 'queued' | 'processing' | 'done' | 'error';
  thumbSrc?: string;
  onDelete?: () => void;
};
```

**Visual spec:**
- Container: flex items-center gap-4 w-full bg-card rounded-task border border-era-accent/35 py-[14px] px-4

---

### TaskList

**File:** `components/queue/TaskList.tsx`

**Purpose:** Renders a list of TaskCard components.

**Props:**
```typescript
type TaskListProps = {
  tasks: Array<{
    id: string;
    title: string;
    meta: string;
    status: 'queued' | 'processing' | 'done' | 'error';
    thumbSrc?: string;
  }>;
  onDelete?: (id: string) => void;
};
```

**Visual spec:**
- Container: flex flex-col gap-2 w-full

---

## 4. Chat + Status Components

### ChatMessage

**File:** `components/chat/ChatMessage.tsx`

**Purpose:** Single message bubble in the chat history.

**Props:**
```typescript
type ChatMessageProps = {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};
```

**Visual spec:**
- `user`: align right, bg-era-bg-2 text-era-fg, rounded-[18px_18px_4px_18px], max-w-[60%], px-4 py-3
- `assistant`: align left, bg-transparent text-era-fg, no background, max-w-[70%]
- Timestamp: text-xs text-era-fg-low mt-1

---

### ChatArea

**File:** `components/chat/ChatArea.tsx`

**Purpose:** Scrollable message history area.

**Figma spec:**
- Width: Fill (1440px), Height: Fill (659px)
- Padding: T16 B16 (py-4)
- Gap: 20px between messages

**Props:**
```typescript
type ChatAreaProps = {
  messages: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    createdAt: string;
  }>;
};
```

**Visual spec:**
- Container: flex flex-col flex-1 overflow-y-auto gap-5 py-4 px-6

---

### ComposerTabs

**File:** `components/chat/ComposerTabs.tsx`

**Purpose:** Tab switcher: Text / Image / Video / Audio above the input card.

**Figma spec:**
- Layout: Horizontal, Fill (780px), Hug (40px), Gap: 4px

**Props:**
```typescript
type ComposerTabsProps = {
  active: 'text' | 'image' | 'video' | 'audio';
  onChange: (tab: ComposerTabsProps['active']) => void;
};
```

**Visual spec:**
- Row of 4 tabs, gap-1
- Active tab: bg-era-bg-2 text-era-fg border border-era-line rounded-lg px-3 py-1.5 text-sm font-medium
- Inactive tab: text-era-fg-mute hover:text-era-fg text-sm px-3 py-1.5 rounded-lg
- `'use client'`

---

### InputCard

**File:** `components/chat/InputCard.tsx`

**Purpose:** Composer input card — textarea + send button.

**Figma spec:**
- Width: Fill (780px), Hug (138px)
- Border-radius: TR22 BR22 BL22 (top-left = 0, others = 22px)
- Border: 1px solid era/line `#2A221E`
- Padding: T14 R16 B12 L16
- Gap: 10px between elements
- Background: era/bg-1 `#141110`

**Props:**
```typescript
type InputCardProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
};
```

**Visual spec:**
- Container: flex flex-col gap-[10px] bg-era-bg-1 border border-era-line pt-[14px] px-4 pb-3
- Border-radius: rounded-[0_22px_22px_22px]
- Textarea: bg-transparent text-era-fg placeholder:text-era-fg-low resize-none outline-none text-base leading-[150%] min-h-[72px]
- Bottom row: flex justify-between items-center — char count (text-xs text-era-fg-low) + send button (primary, icon)
- `'use client'`

---

### StatusBarItem

**File:** `components/chat/StatusBarItem.tsx`

**Purpose:** Single status row inside the StatusBar (label + value).

**Figma spec (lb):**
- Layout: Vertical, Hug (180px), Hug (63px), Gap: 10px

**Props:**
```typescript
type StatusBarItemProps = {
  label: string;
  state: 'generating' | 'queued' | 'done';
  value?: string;
};
```

**Visual spec:**
- Label: text-xs text-era-fg-mute font-mono uppercase tracking-wide
- Value: text-sm font-medium text-era-fg
- `generating`: value text-era-accent-2 with animated pulse dot
- `done`: value text-era-fg-dim

---

### StatusBar

**File:** `components/chat/StatusBar.tsx`

**Purpose:** Floating generation status widget, positioned above the composer.

**Figma spec:**
- Width: 332px fixed, Hug height
- Border-radius: 18px (rounded-status)
- Border: 1px solid era/accent at 35%
- Background: era/bg-2 `#1A1614`
- Drop Shadow 1: 0 16px 40px -4px rgba(0,0,0,0.55)
- Drop Shadow 2: 0 0 30px -6px rgba(232,84,33,0.18) (accent glow)

**Props:**
```typescript
type StatusBarProps = {
  items: Array<{
    label: string;
    state: 'generating' | 'queued' | 'done';
    value?: string;
  }>;
  visible: boolean;
};
```

**Visual spec:**
- Position: absolute, bottom offset above composer, right-aligned or centered
- Container: w-[332px] bg-era-bg-2 border border-era-accent/35 rounded-status p-4 flex flex-col gap-3
- Shadow: shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]
- Renders StatusBarItem for each item
- Hidden when `visible=false`

---

## Pages Assembly

### Queue page (`app/queue/page.tsx`)
```
<main bg-era-bg>
  <Header activeRoute="queue" />
  <section max-w-[1120px] mx-auto px-[64px] flex flex-col gap-12>
    <TitleRow onClearDone={...} />
    <StatsBar queued={x} processing={x} done={x} error={x} />
    <Toolbar activeFilter={...} onFilterChange={...} />
    <TaskList tasks={[...]} onDelete={...} />
  </section>
</main>
```

### Chat page (`app/chat/page.tsx`)
```
<main bg-era-bg flex flex-col h-screen>
  <Header activeRoute="chat" />
  <ChatArea messages={[...]} />
  <composer section centered>
    <ComposerTabs active={...} onChange={...} />
    <InputCard value={...} onChange={...} onSubmit={...} />
  </composer>
  <StatusBar items={[...]} visible={...} /> ← floating
</main>
```

---

## Data & State Notes

- All mock data lives in the page files (no API calls yet)
- Interactive components (`Toolbar`, `ComposerTabs`, `InputCard`, `StatusBar`) are `'use client'`
- `TaskList` and `TaskCard` can be Server Components if `onDelete` is omitted; add `'use client'` when wiring delete handler
- `ChatArea` can be Server Component (reads messages prop)
