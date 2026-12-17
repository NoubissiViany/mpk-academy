import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";

export default async function LanguageLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: React.ReactNode;
}) {
  if (!isLocale((await params).lang)) notFound();
  return children;
}
