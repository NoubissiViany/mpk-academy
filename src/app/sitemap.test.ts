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
    expect(entries.map(({ url }) => url).sort()).toEqual([
      base,
      `${base}/diagnostic`,
      `${base}/privacy`,
      `${base}/themes/en`,
      `${base}/themes/fr`,
    ]);
    const languages = { en: `${base}/themes/en`, fr: `${base}/themes/fr` };
    for (const url of Object.values(languages)) {
      const entry = entries.find((page) => page.url === url);
      expect(entry?.alternates?.languages).toEqual(languages);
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
    expect(sitemap()[0].url).toBe("http://localhost:3100");
    expect(robots().sitemap).toBe("http://localhost:3100/sitemap.xml");
  });
});
