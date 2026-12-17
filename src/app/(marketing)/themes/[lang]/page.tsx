import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecurringThemes } from "@/features/marketing/recurring-themes";
import { isLocale, locales } from "@/i18n/config";
import { publicMetadata, PageSchema } from "@/lib/public-metadata";

export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return publicMetadata(lang, "themes");
}

export default async function ThemesInLanguagePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <>
      <PageSchema lang={lang} page="themes" />
      <RecurringThemes lang={lang} />
    </>
  );
}
