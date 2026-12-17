"use client";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { pathLocale } from "@/i18n/public-path";
import { AppProvider } from "./app-provider";

export function LocalizedApp({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  return (
    <AppProvider
      initialLocale={initialLocale}
      routeLocale={pathLocale(usePathname())}
    >
      {children}
    </AppProvider>
  );
}
