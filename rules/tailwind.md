# Tailwind CSS Rules

> This project uses **Tailwind CSS v4**. Configuration is CSS-first via `@theme` in `app/globals.css`.
> There is no `tailwind.config.ts` file in Tailwind v4.

## Era2 Design Tokens

All Era2 tokens are registered in `app/globals.css` under `@theme inline {}`.
The full token set covers: breakpoints, colors, fonts, font sizes, line heights, letter spacing, spacing, and border radius.

### Breakpoints

| Token | Value | Prefix |
|-------|-------|--------|
| `--breakpoint-md` | 768px | `md:` |
| `--breakpoint-lg` | 1440px | `lg:` |

Base (no prefix) = mobile, `md:` = tablet, `lg:` = desktop.

### Colors

Use as `bg-era-bg`, `text-era-fg`, `border-era-line`, etc.

| Token | HEX | Usage |
|-------|-----|-------|
| `--color-era-bg` | `#0E0B0A` | `bg-era-bg` |
| `--color-era-fg` | `#F6EFE9` | `text-era-fg` |
| `--color-era-accent` | `#E85420` | `bg-era-accent` / `text-era-accent` |
| `--color-era-line` | `#2A221E` | `border-era-line` |
| `--color-card` | `#141110` | `bg-card` |
| `--color-destructive` | `#FF5F57` | `text-destructive` |

### Spacing tokens

| Token | Value | Example use |
|-------|-------|-------------|
| `--spacing-section-padding` | 64px | page padding |
| `--spacing-section-gap` | 48px | gap between sections |
| `--spacing-header-h` | 24px | header horizontal padding |
| `--spacing-task-v` / `--spacing-task-h` | 14px / 16px | task card padding |
| `--spacing-task-gap` | 16px | task internal gap |
| `--spacing-chat-gap` | 20px | chat message gap |

Use as arbitrary values: `px-[var(--spacing-header-h)]` or define utility classes.

### Typography

Font sizes: `text-[var(--font-size-display-1)]` (72px), `text-[var(--font-size-h3)]` (24px), etc.

### Border radius

| Token | Value | Tailwind |
|-------|-------|---------|
| `--radius-task` | 16px | `rounded-task` |
| `--radius-thumb` | 12px | `rounded-thumb` |
| `--radius-status` | 18px | `rounded-status` |

## Token → Class Mapping

| CSS Variable | Tailwind Class |
|-------------|----------------|
| `--color-era-bg` | `bg-era-bg` / `text-era-bg` |
| `--color-era-fg` | `text-era-fg` |
| `--color-era-accent` | `bg-era-accent` / `text-era-accent` |
| `--color-era-line` | `border-era-line` |
| `--color-card` | `bg-card` |
| `--radius-task` | `rounded-task` |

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
