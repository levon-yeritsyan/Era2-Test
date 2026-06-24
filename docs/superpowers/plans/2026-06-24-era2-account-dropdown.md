# Era2 Account Dropdown Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add a keyboard-accessible account dropdown opened from the header avatar (profile, nav, account actions, theme, logout).

**Architecture:** New `Avatar` (presentational), `MenuItem` (row), and `AccountMenu` (trigger + dropdown + logic). `AccountMenu` replaces `UserAvatar` in the header. Active nav highlighting via `usePathname`; theme row via next-themes; entry animation via a globals.css keyframe.

**Tech Stack:** Next.js 16, next-intl, next-themes, lucide-react, Tailwind v4

## Global Constraints

- actions = visual placeholders (no logout confirm); a11y = full; profile mock = «Анна Смирнова / anna@era2.ai»
- comments/JSDoc English; icons via lucide; no overflow at 320px; works dark + light
- Commits handled by the user
- Verify: `tsc`, `lint`, `build`, Playwright

---

### Task 1: i18n + animation keyframe

**Files:** `messages/ru.json`, `app/globals.css`

- [ ] **Step 1:** Add the `account` block to `messages/ru.json` (after the `chat` object, before the closing brace)

```json
  ,
  "account": {
    "menu": "Меню аккаунта",
    "name": "Анна Смирнова",
    "email": "anna@era2.ai",
    "profile": "Профиль",
    "settings": "Настройки",
    "theme": "Тема",
    "logout": "Выйти"
  }
```

- [ ] **Step 2:** Append the menu entry animation to the end of `app/globals.css`

```css
@keyframes era-menu-in {
  from {
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.era-menu-in {
  animation: era-menu-in 130ms ease-out;
  transform-origin: top right;
}
```

- [ ] **Step 3:** Verify — `npx tsc --noEmit` (no TS impact yet).

---

### Task 2: Avatar (presentational)

**Files:** `components/layout/Avatar.tsx` (new)

- [ ] **Step 1:** Create `components/layout/Avatar.tsx`

```tsx
import { cn } from "@/lib/utils/cn";

type AvatarProps = {
  initial?: string;
  size?: "sm" | "md";
  className?: string;
};

const SIZE_STYLES = {
  sm: "h-9 w-9 text-sm",
  md: "h-10 w-10 text-base",
} as const;

/**
 * Presentational gradient avatar showing a single initial.
 *
 * @param initial - Initial letter to display. Defaults to "A".
 * @param size - Avatar size: "sm" (36px) or "md" (40px). Defaults to "sm".
 * @param className - Extra classes.
 */
export default function Avatar({
  initial = "A",
  size = "sm",
  className,
}: AvatarProps) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8C4D99] to-[#4D3380] font-medium text-white",
        SIZE_STYLES[size],
        className,
      )}
    >
      {initial}
    </span>
  );
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 3: MenuItem (row)

**Files:** `components/layout/MenuItem.tsx` (new)

- [ ] **Step 1:** Create `components/layout/MenuItem.tsx`

```tsx
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type MenuItemProps = {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  destructive?: boolean;
  right?: React.ReactNode;
  onClick?: () => void;
};

/**
 * A single row in the account dropdown.
 *
 * @param icon - Leading Lucide icon.
 * @param label - Row label.
 * @param active - Whether this row represents the current section.
 * @param destructive - Whether this is a destructive action (e.g. logout).
 * @param right - Optional trailing element (checkmark, toggle).
 * @param onClick - Click handler.
 */
export default function MenuItem({
  icon: Icon,
  label,
  active = false,
  destructive = false,
  right,
  onClick,
}: MenuItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={onClick}
      className={cn(
        "flex h-10 w-full items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-1 focus-visible:ring-era-accent",
        active
          ? "bg-era-accent-soft text-era-accent"
          : destructive
            ? "text-destructive hover:bg-era-danger-soft"
            : "text-era-fg-dim hover:bg-secondary hover:text-era-fg",
      )}
    >
      <Icon size={20} strokeWidth={1.5} className="shrink-0" />
      <span className="flex-1 text-left">{label}</span>
      {right}
    </button>
  );
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 4: AccountMenu (trigger + dropdown + logic)

**Files:** `components/layout/AccountMenu.tsx` (new)

- [ ] **Step 1:** Create `components/layout/AccountMenu.tsx`

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import {
  MessageSquare,
  ListChecks,
  User,
  Settings,
  Moon,
  Sun,
  LogOut,
  Check,
} from "lucide-react";
import Avatar from "@/components/layout/Avatar";
import MenuItem from "@/components/layout/MenuItem";
import { cn } from "@/lib/utils/cn";

/**
 * Account dropdown opened from the header avatar: profile header, screen
 * navigation, account actions, theme toggle, and a destructive logout.
 * Fully keyboard accessible (arrow keys, Esc, focus management).
 */
export default function AccountMenu() {
  const t = useTranslations("account");
  const tNav = useTranslations("nav");
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const first = menuRef.current?.querySelector<HTMLElement>(
      '[role="menuitem"]',
    );
    first?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const navigate = (href: string) => {
    router.push(href);
    setOpen(false);
  };

  const handleMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
    );
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement as HTMLElement);

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        items[(index + 1) % items.length]?.focus();
        break;
      case "ArrowUp":
        event.preventDefault();
        items[(index - 1 + items.length) % items.length]?.focus();
        break;
      case "Home":
        event.preventDefault();
        items[0]?.focus();
        break;
      case "End":
        event.preventDefault();
        items[items.length - 1]?.focus();
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
    }
  };

  const isDark = resolvedTheme === "dark";
  const navItems = [
    { href: "/chat", label: tNav("chat"), icon: MessageSquare },
    { href: "/queue", label: tNav("queue"), icon: ListChecks },
  ];

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={tNav("account")}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "rounded-full outline-none transition-shadow",
          open && "ring-2 ring-era-accent",
        )}
      >
        <Avatar />
      </button>

      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("menu")}
          onKeyDown={handleMenuKeyDown}
          className="era-menu-in absolute right-0 top-full z-50 mt-2 w-[260px] max-w-[calc(100vw-2rem)] rounded-[18px] border border-era-line bg-era-bg-2 p-2 shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]"
        >
          <div className="flex items-center gap-3 rounded-[12px] p-3">
            <Avatar size="md" />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold text-era-fg">
                {t("name")}
              </span>
              <span className="truncate text-xs text-era-fg-mute">
                {t("email")}
              </span>
            </div>
          </div>

          <div className="my-1 h-px bg-era-line" />

          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <MenuItem
                key={item.href}
                icon={item.icon}
                label={item.label}
                active={active}
                right={
                  active ? <Check size={16} strokeWidth={2} /> : undefined
                }
                onClick={() => navigate(item.href)}
              />
            );
          })}

          <div className="my-1 h-px bg-era-line" />

          <MenuItem icon={User} label={t("profile")} onClick={close} />
          <MenuItem icon={Settings} label={t("settings")} onClick={close} />
          <MenuItem
            icon={isDark ? Moon : Sun}
            label={t("theme")}
            onClick={() => setTheme(isDark ? "light" : "dark")}
          />

          <div className="my-1 h-px bg-era-line" />

          <MenuItem
            icon={LogOut}
            label={t("logout")}
            destructive
            onClick={close}
          />
        </div>
      ) : null}
    </div>
  );
}
```

- [ ] **Step 2:** Verify — `npx tsc --noEmit && npm run lint`.

---

### Task 5: Wire into Header, remove UserAvatar

**Files:** `components/layout/Header.tsx`, delete `components/layout/UserAvatar.tsx`

- [ ] **Step 1:** In `Header.tsx`, swap the import

```tsx
import AccountMenu from "@/components/layout/AccountMenu";
```
(remove the `import UserAvatar ...` line)

- [ ] **Step 2:** Replace `<UserAvatar className="shrink-0" />` with

```tsx
      <AccountMenu />
```

- [ ] **Step 3:** Delete the old file

```bash
rm "components/layout/UserAvatar.tsx"
```

- [ ] **Step 4:** Verify — `rm -rf .next && npx tsc --noEmit && npm run lint && npm run build`.

---

### Task 6: Final verification (Playwright)

- [ ] **Step 1:** Dev server. On `/queue`: click avatar → menu opens with ring; «Очередь» is active (accent + check); profile shows name/email; Esc closes and returns focus to avatar.
- [ ] **Step 2:** Click «Тема» → theme switches, menu stays open; click «Чат» → navigates to /chat and menu closes; on /chat «Чат» is active.
- [ ] **Step 3:** 320px — menu within viewport (no overflow); dark + light both readable. Screenshot.

---

## Self-Review

**Spec coverage:** Avatar (T2), MenuItem with states (T3), AccountMenu trigger+panel+profile+nav+account+theme+logout+a11y (T4), header wiring + UserAvatar removal (T5), i18n account ns + keyframe (T1), verification (T6). ✅

**Placeholder scan:** none.

**Type consistency:** `Avatar` size union sm/md used in trigger + profile; `MenuItem` props (icon/label/active/destructive/right/onClick) match all call sites in AccountMenu; `navItems` icons are `LucideIcon`; `usePathname`/`useRouter` from next/navigation; theme via `resolvedTheme`/`setTheme`. Header no longer imports `UserAvatar` (deleted T5).
