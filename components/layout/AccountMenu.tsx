"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  MessageSquare,
  ListChecks,
  User,
  Settings,
  LogOut,
  Check,
} from "lucide-react";
import Avatar from "@/components/layout/Avatar";
import MenuItem from "@/components/layout/MenuItem";
import { cn } from "@/lib/utils/cn";
import { MOCK_USER } from "@/lib/mockData";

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
      case "Tab":
        // Trap focus within the menu; Esc or a selection closes it.
        event.preventDefault();
        items[
          event.shiftKey
            ? (index - 1 + items.length) % items.length
            : (index + 1) % items.length
        ]?.focus();
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
    }
  };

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
        <Avatar initial={MOCK_USER.initial} />
      </button>

      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("menu")}
          onKeyDown={handleMenuKeyDown}
          className="era-menu-in absolute right-0 top-full z-50 mt-2 w-[260px] max-w-[calc(100vw-2rem)] rounded-status border border-era-line bg-era-bg-2 p-2 shadow-era-pop"
        >
          <div className="flex items-center gap-3 rounded-thumb p-3">
            <Avatar size="md" initial={MOCK_USER.initial} />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-semibold text-era-fg">
                {MOCK_USER.name}
              </span>
              <span className="truncate text-xs text-era-fg-mute">
                {MOCK_USER.email}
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
                right={active ? <Check size={16} strokeWidth={2} /> : undefined}
                onClick={() => navigate(item.href)}
              />
            );
          })}

          <div className="my-1 h-px bg-era-line" />

          <MenuItem icon={User} label={t("profile")} onClick={close} />
          <MenuItem icon={Settings} label={t("settings")} onClick={close} />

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
