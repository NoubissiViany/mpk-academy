import { PageSchema, publicMetadata } from "@/lib/public-metadata";
import { DiagnosticFlow } from "@/features/diagnostic/diagnostic-flow";
import { getLocale } from "@/i18n/server";
import { getPublicDiagnosticQuestions } from "@/lib/server/content";

export async function generateMetadata() {
  return publicMetadata(await getLocale(), "diagnostic");
}

export default async function DiagnosticPage() {
  const lang = await getLocale();
  return (
    <div className="focus-shell min-h-[calc(100vh-4rem)] py-4 sm:py-12">
      <div className="container-page">
        <PageSchema lang={lang} page="diagnostic" />
        <DiagnosticFlow questions={getPublicDiagnosticQuestions()} />
      </div>
    </div>
  );
}
