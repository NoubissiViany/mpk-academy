import { expect, test } from "@playwright/test";

test("localized public pages expose matching search metadata without JavaScript", async ({
  browser,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop",
    "The response HTML is the same for both viewports.",
  );
  test.setTimeout(120000);
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: testInfo.project.use.baseURL,
  });
  const page = await context.newPage();
  try {
    for (const lang of ["fr", "en"]) {
      const other = lang === "en" ? "fr" : "en";
      await context.setExtraHTTPHeaders({
        "Accept-Language": other,
        cookie: "mpk_locale=" + other,
      });
      for (const slug of [
        "",
        "/diagnostic",
        "/privacy",
        "/tef-canada",
        "/tcf-canada",
        "/themes",
      ]) {
        const path = (locale: string) =>
          slug === "/themes" ? "/themes/" + locale : "/" + locale + slug;
        const response = await page.goto(path(lang));
        expect(response?.status()).toBe(200);
        expect(response?.request().redirectedFrom()).toBeNull();
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("meta[name=robots]")).toHaveAttribute(
          "content",
          /^index/,
        );
        const canonical = await page
          .locator("link[rel=canonical]")
          .getAttribute("href");
        expect(new URL(canonical!).pathname).toBe(path(lang));
        if (slug === "/themes") {
          const description = await page
            .locator('meta[name="description"]')
            .getAttribute("content");
          expect(description).toContain("TEF Canada");
          expect(description).not.toMatch(/every month|chaque mois/i);
          await expect(page.locator("article header")).not.toContainText(
            /this month|ce mois-ci/i,
          );
        }
        for (const locale of [lang, other, "x-default"]) {
          await expect(
            page.locator(`link[hreflang="${locale}"]`),
          ).toHaveAttribute(
            "href",
            new URL(path(locale === "x-default" ? "en" : locale), canonical!)
              .href,
          );
        }
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
          "content",
          canonical!,
        );
        await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
          "content",
          "summary_large_image",
        );
        const data = JSON.parse(
          await page.locator('script[type="application/ld+json"]').innerText(),
        );
        const types = data["@graph"].map(
          (entity: Record<string, string>) => entity["@type"],
        );
        expect(types).toEqual(
          expect.arrayContaining(["WebSite", "Organization", "WebPage"]),
        );
        if (slug.endsWith("canada"))
          expect(types).toEqual(
            expect.arrayContaining(["Article", "BreadcrumbList"]),
          );
      }
    }
    for (const path of [
      "/login",
      "/register",
      "/diagnostic/results",
      "/forgot-password",
    ]) {
      await page.goto(path);
      await expect(page.locator("meta[name=robots]")).toHaveAttribute(
        "content",
        /noindex/,
      );
    }
  } finally {
    await context.close();
  }
});

test("switching languages preserves the guide and links to the matching assessment", async ({
  page,
}) => {
  await page.goto("/fr/tef-canada");
  const menu = page.getByRole("button", { name: "Ouvrir la navigation" });
  if (await menu.isVisible()) await menu.click();
  await page
    .getByRole("group")
    .filter({ visible: true })
    .getByRole("button", { name: /^(en|English)$/i })
    .click();
  await expect(page).toHaveURL(/\/en\/tef-canada$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.locator("main").getByRole("link", { name: "Start free assessment" }),
  ).toHaveAttribute("href", "/en/diagnostic");
});
