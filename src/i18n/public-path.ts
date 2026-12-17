import { isLocale, type Locale } from "./config";

export const publicPages = [
  "home",
  "diagnostic",
  "privacy",
  "themes",
  "tef-canada",
  "tcf-canada",
] as const;
export type PublicPage = (typeof publicPages)[number];

export function publicPath(lang: Locale, page: PublicPage = "home") {
  if (page === "themes") return `/themes/${lang}`;
  return page === "home" ? `/${lang}` : `/${lang}/${page}`;
}

export function pathLocale(pathname: string) {
  const [, first, second] = pathname.split("/");
  const lang = first === "themes" ? second : first;
  return isLocale(lang) ? lang : undefined;
}

export function translatedPath(pathname: string, lang: Locale) {
  const page = publicPages.find(
    (page) =>
      publicPath("en", page) === pathname ||
      publicPath("fr", page) === pathname,
  );
  return page ? publicPath(lang, page) : undefined;
}
