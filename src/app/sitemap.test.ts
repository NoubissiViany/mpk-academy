import { afterEach, describe, expect, it, vi } from "vitest";
import { getAppUrl } from "@/lib/app-url";
import robots from "./robots";
import sitemap from "./sitemap";

describe("public sitemap", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("uses the public domain for all beta pages and language links", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://mpk-academy.vercel.app");
    vi.stubEnv("NEXT_PUBLIC_BETA_MODE", "true");

    const base = "https://www.mpkacademy.com";
    const entries = sitemap();
    expect(entries).toHaveLength(12);
    for (const path of [
      "",
      "/diagnostic",
      "/privacy",
      "/tef-canada",
      "/tcf-canada",
      "/themes",
    ]) {
      const url = (lang: string) =>
        path === "/themes"
          ? base + "/themes/" + lang
          : base + "/" + lang + path;
      const languages = {
        en: url("en"),
        fr: url("fr"),
        "x-default": url("en"),
      };
      for (const localized of [languages.en, languages.fr]) {
        expect(
          entries.find((entry) => entry.url === localized)?.alternates
            ?.languages,
        ).toEqual(languages);
      }
    }
    expect(robots().sitemap).toBe(`${base}/sitemap.xml`);
    expect(getAppUrl()).toBe("https://mpk-academy.vercel.app");
  });

  it("includes pricing when the page is public", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_BETA_MODE", "false");
    expect(sitemap().map(({ url }) => url)).toContain(
      "https://www.mpkacademy.com/pricing",
    );
  });

  it("uses the configured development origin locally", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3100/");
    expect(sitemap()[0].url).toBe("http://localhost:3100/en");
    expect(robots().sitemap).toBe("http://localhost:3100/sitemap.xml");
  });
});
