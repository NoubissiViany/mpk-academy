import type { Metadata } from "next";
import { intlLocale, type Locale } from "@/i18n/config";
import { messagesFor } from "@/i18n/messages";
import { publicPath, type PublicPage } from "@/i18n/public-path";
import { getCanonicalSiteUrl } from "./app-url";
import { guides, reviewed } from "@/content/exam-guides";

function details(lang: Locale, page: PublicPage) {
  const { metadata: t, themes } = messagesFor(lang);
  switch (page) {
    case "home":
      return { title: t.defaultTitle, description: t.description };
    case "diagnostic":
      return { title: t.diagnostic, description: t.diagnosticDescription };
    case "privacy":
      return { title: t.privacy, description: t.privacyDescription };
    case "themes":
      return { title: themes.title, description: themes.metaDescription };
    default:
      return guides[lang][page];
  }
}

export function publicMetadata(lang: Locale, page: PublicPage): Metadata {
  const { title, description } = details(lang, page);
  const canonical = publicPath(lang, page);
  const en = publicPath("en", page);
  const socialTitle = page === "home" ? title : title + " | MPK Academy";
  const image = {
    url: `/share/${lang}.png`,
    width: 1200,
    height: 630,
    alt: messagesFor(lang).metadata.defaultTitle,
  };
  return {
    title: { absolute: socialTitle },
    description,
    robots: { index: true, follow: true },
    alternates: {
      canonical,
      languages: { en, fr: publicPath("fr", page), "x-default": en },
    },
    openGraph: {
      title: socialTitle,
      description,
      siteName: "MPK Academy",
      url: canonical,
      locale: intlLocale(lang).replace("-", "_"),
      type:
        page === "tef-canada" || page === "tcf-canada" ? "article" : "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}

export function PageSchema({ lang, page }: { lang: Locale; page: PublicPage }) {
  const base = getCanonicalSiteUrl();
  const home = base + publicPath(lang);
  const url = base + publicPath(lang, page);
  const { title, description } = details(lang, page);
  const publisher = { "@id": base + "/#organization" };
  const website = { "@id": base + "/#website" };
  const article = page === "tef-canada" || page === "tcf-canada";
  const graph = [
    { "@type": "Organization", ...publisher, name: "MPK Academy", url: base },
    {
      "@type": "WebSite",
      ...website,
      url: base,
      name: "MPK Academy",
      inLanguage: ["en", "fr"],
      publisher,
    },
    {
      "@type": "WebPage",
      "@id": url + "#page",
      url,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: website,
      publisher,
      ...(article ? { breadcrumb: { "@id": url + "#breadcrumb" } } : {}),
    },
    ...(article
      ? [
          {
            "@type": "Article",
            headline: title,
            description,
            inLanguage: lang,
            author: publisher,
            publisher,
            dateModified: reviewed,
            mainEntityOfPage: { "@id": url + "#page" },
            image: base + `/share/${lang}.png`,
          },
          {
            "@type": "BreadcrumbList",
            "@id": url + "#breadcrumb",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "MPK Academy",
                item: home,
              },
              { "@type": "ListItem", position: 2, name: title, item: url },
            ],
          },
        ]
      : []),
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": graph,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
