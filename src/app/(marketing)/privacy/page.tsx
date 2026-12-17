import { PageSchema, publicMetadata } from "@/lib/public-metadata";
import { contactEmail } from "@/config/product";
import { PrivacyNotice } from "@/features/legal/privacy-notice";
import { getLocale } from "@/i18n/server";

export async function generateMetadata() {
  return publicMetadata(await getLocale(), "privacy");
}

export default async function PrivacyPage() {
  const lang = await getLocale();
  return (
    <div className="container-page py-16">
      <PageSchema lang={lang} page="privacy" />
      <PrivacyNotice locale={lang} contactEmail={contactEmail()} />
    </div>
  );
}
