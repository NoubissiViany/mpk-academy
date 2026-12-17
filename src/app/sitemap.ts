import type { MetadataRoute } from "next";
import { isBetaMode } from "@/config/product";
import { locales } from "@/i18n/config";
import { publicPages, publicPath } from "@/i18n/public-path";
import { getCanonicalSiteUrl } from "@/lib/app-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getCanonicalSiteUrl();
  return [
    ...publicPages.flatMap((page) => {
      const en = base + publicPath("en", page);
      const fr = base + publicPath("fr", page);
      return locales.map((lang) => ({
        url: base + publicPath(lang, page),
        alternates: { languages: { en, fr, "x-default": en } },
      }));
    }),
    ...(isBetaMode() ? [] : [{ url: base + "/pricing" }]),
  ];
}
