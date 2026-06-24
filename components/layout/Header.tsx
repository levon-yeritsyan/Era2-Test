"use client";

import { useState } from "react";
import Logo from "@/components/layout/Logo";
import SearchBar from "@/components/layout/SearchBar";
import SearchButton from "@/components/layout/SearchButton";
import ThemeToggle from "@/components/layout/ThemeToggle";
import AccountMenu from "@/components/layout/AccountMenu";

type HeaderProps = {
  onSearchChange?: (value: string) => void;
};

/**
 * Shared top bar: logo, search, theme toggle, and account avatar.
 * Owns the search query and surfaces changes via `onSearchChange`.
 *
 * @param onSearchChange - Optional handler invoked with the search query.
 */
export default function Header({ onSearchChange }: HeaderProps) {
  const [search, setSearch] = useState("");

  const handleChange = (value: string) => {
    setSearch(value);
    onSearchChange?.(value);
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-form-border bg-era-bg px-4 sm:gap-3 md:px-6">
      <Logo className="shrink-0" />
      <SearchBar
        value={search}
        onChange={handleChange}
        className="ml-auto hidden w-full min-w-0 max-w-[240px] md:flex md:max-w-[280px]"
      />
      <SearchButton className="ml-auto shrink-0 md:hidden" />
      <ThemeToggle className="shrink-0" />
      <AccountMenu />
    </header>
  );
}
