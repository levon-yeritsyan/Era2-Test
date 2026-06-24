# Era2 — Account Dropdown Design Spec

> Date: 2026-06-24
> Source: `era2-account-dropdown-spec.md`
> Decisions: actions = visual placeholders (no logout confirm); a11y = full; profile mock = «Анна Смирнова / anna@era2.ai»

---

## Goal

Add an account dropdown opened from the header avatar: profile header, screen navigation (Чат / Очередь), account items (Профиль, Настройки, Тема), and a destructive «Выйти». Full keyboard a11y. Visual placeholders for non-navigational actions.

---

## Components

```
components/layout/
  Avatar.tsx        — presentational gradient avatar (initial), size sm/md (NEW)
  MenuItem.tsx      — one menu row: icon + label + optional right slot, role=menuitem (NEW)
  AccountMenu.tsx   — trigger button + dropdown panel + all open/close/focus logic (NEW)
  UserAvatar.tsx    — DELETE (replaced by AccountMenu trigger; Avatar covers visuals)
  Header.tsx        — render <AccountMenu /> instead of <UserAvatar />
```

- `Avatar` is reused by the trigger (36px) and the profile header (40px).
- `MenuItem` is purely presentational (no routing); `AccountMenu` wires behavior.

---

## AccountMenu behavior

State: `open` (boolean). `usePathname()` for active route, `useRouter()` for navigation, `useTheme()` for the theme row.

- Trigger (avatar button): `aria-haspopup="menu"`, `aria-expanded={open}`, `aria-controls`. Click toggles. When open → `ring-2 ring-era-accent`.
- Open → focus first menu item. Close via Esc or item-select → return focus to trigger. Close via outside click → no focus move.
- Keyboard (full): ArrowDown/Up move roving focus across `[role="menuitem"]` (wrap), Home/End jump, Esc closes, Enter/Space activate (native button).
- Items are focused imperatively (`querySelectorAll('[role="menuitem"]')`) — no per-item refs, no extra renders (avoids the `set-state-in-effect` lint).

### Item actions
| Item | Icon | Action |
|------|------|--------|
| Чат | MessageSquare | `router.push("/chat")` + close |
| Очередь | ListChecks | `router.push("/queue")` + close |
| Профиль | User | close (placeholder) |
| Настройки | Settings | close (placeholder) |
| Тема | Moon/Sun (current) | `setTheme(...)` — menu stays open |
| Выйти | LogOut | close (placeholder, destructive) |

- Active nav item (`pathname === href`) → `accent-soft` bg + `era-accent` text + trailing `Check` icon.

---

## Visual mapping (from the source spec, via existing tokens)

### Trigger
- `Avatar` 36×36, `rounded-full`, gradient `from-[#8C4D99] to-[#4D3380]`, initial «A» white.
- Open ring: `ring-2 ring-era-accent`.

### Dropdown panel
- `absolute right-0 top-full mt-2 z-50 w-[260px] max-w-[calc(100vw-2rem)]`
- `rounded-[18px] border border-era-line bg-era-bg-2 p-2`
- shadow = StatusBar two-layer: `shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,33,0.18)]`
- `role="menu"`, `aria-label` from `account.menu`
- Entry animation `era-menu-in` (see globals.css), origin top-right.

### profileHeader
- `flex items-center gap-3 rounded-[12px] p-3`
- `Avatar` size md (40); name `text-sm font-semibold text-era-fg`; email `text-xs text-era-fg-mute`.

### divider
- `my-1 h-px bg-era-line`

### MenuItem
- `flex h-10 w-full items-center gap-2.5 rounded-[10px] px-3 text-sm font-medium`
- Icon 20 (inherits text color via currentColor), label `flex-1 text-left`, optional right slot.
- States:
  - default → `text-era-fg-dim hover:bg-secondary hover:text-era-fg`
  - active → `bg-era-accent-soft text-era-accent`
  - destructive → `text-destructive hover:bg-era-danger-soft`
  - focus → `focus-visible:ring-1 focus-visible:ring-era-accent` (keyboard), `outline-none`
- `role="menuitem"`, `tabIndex={-1}`.

---

## globals.css — entry animation

```css
@keyframes era-menu-in {
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.era-menu-in { animation: era-menu-in 130ms ease-out; transform-origin: top right; }
```

(Exit is instant — entry animation only, per YAGNI. Source spec lists exit as a recommendation.)

---

## i18n — add `account` namespace (`messages/ru.json`)

```json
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

- Nav rows reuse `nav.chat` / `nav.queue`. Trigger aria reuses `nav.account`.

---

## Constraints

- Client component (`"use client"`), comments/JSDoc English, icons via lucide.
- Works in dark + light themes (tokens are theme-aware).
- No horizontal overflow at 320px (panel `max-w-[calc(100vw-2rem)]`, right-aligned).
- Verify: `tsc`, `lint`, `build`, Playwright (open menu, active route highlight, theme toggle stays open, Esc closes, 320 + desktop, dark + light).

## Out of scope

- Real profile/settings pages, real auth/logout, exit animation.
