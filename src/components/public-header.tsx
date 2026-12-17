"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useRef, useState } from "react";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Wordmark } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useApp } from "@/components/providers/app-provider";
import { isBetaMode } from "@/config/product";
import { getOnboardingStage } from "@/lib/domain/onboarding";
import { publicPath } from "@/i18n/public-path";
import { useI18n } from "@/i18n/client";

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { state } = useApp();
  const { t, locale } = useI18n();
  const nav = t.common.nav;
  const links = [
    { href: publicPath(locale) + "#how-it-works", label: nav.how },
    ...(isBetaMode() ? [] : [{ href: "/pricing", label: nav.pricing }]),
  ];
  const ready = getOnboardingStage(state) === "complete";
  const primary = ready
    ? { href: "/dashboard", label: nav.dashboard }
    : { href: publicPath(locale, "diagnostic"), label: nav.startAssessment };
  const account = ready
    ? {
        href: publicPath(locale, "diagnostic"),
        label: t.diagnostic.intro.retake,
      }
    : state.user
      ? { href: "/dashboard", label: nav.dashboard }
      : { href: "/login", label: nav.signIn };
  return (
    <header
      onClick={(event) => {
        if ((event.target as Element).closest("a")) {
          setOpen(false);
          if (open) menuButton.current?.focus();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
      className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl"
    >
      <div className="container-page flex h-16 items-center justify-between">
        <Wordmark href={publicPath(locale)} />
        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label={nav.main}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <LanguageSwitcher compact />
          <Button asChild variant="ghost">
            <Link href={account.href}>{account.label}</Link>
          </Button>
          <Button asChild>
            <Link href={primary.href}>{primary.label}</Link>
          </Button>
        </div>
        <button
          className="rounded-lg p-2 lg:hidden"
          aria-label={open ? nav.closeMenu : nav.openMenu}
          ref={menuButton}
          aria-controls="public-mobile-navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav
          className="container-page flex max-h-[calc(100dvh-4rem)] flex-col gap-2 overflow-y-auto border-t py-4 lg:hidden"
          id="public-mobile-navigation"
          aria-label={nav.mobile}
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 font-semibold hover:bg-muted"
            >
              {link.label}
            </Link>
          ))}
          <div className="my-2">
            <LanguageSwitcher />
          </div>
          <Button asChild variant="secondary">
            <Link href={account.href}>{account.label}</Link>
          </Button>
          <Button asChild>
            <Link href={primary.href}>{primary.label}</Link>
          </Button>
        </nav>
      )}
    </header>
  );
}
