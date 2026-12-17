import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  examSources,
  guides,
  reviewed,
  isExamGuide,
} from "@/content/exam-guides";
import { intlLocale, isLocale } from "@/i18n/config";
import { messagesFor } from "@/i18n/messages";
import { publicPath } from "@/i18n/public-path";
import { PageSchema, publicMetadata } from "@/lib/public-metadata";

type Props = { params: Promise<{ lang: string; guide: string }> };

export async function generateMetadata({ params }: Props) {
  const { lang, guide } = await params;
  if (!isLocale(lang) || !isExamGuide(guide)) notFound();
  return publicMetadata(lang, guide);
}

export default async function GuidePage({ params }: Props) {
  const { lang, guide } = await params;
  if (!isLocale(lang) || !isExamGuide(guide)) notFound();
  const t = guides[lang];
  const exam = t[guide];
  const other = guide === "tef-canada" ? "tcf-canada" : "tef-canada";
  const nav = messagesFor(lang).common.nav;
  const date = new Intl.DateTimeFormat(intlLocale(lang), {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(reviewed));
  const link = "font-semibold text-primary underline underline-offset-4";
  return (
    <article className="container-page max-w-3xl space-y-10 py-10 leading-7 [overflow-wrap:anywhere] sm:py-16 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold">
      <PageSchema lang={lang} page={guide} />
      <header>
        <p className="text-sm">
          <Link className={link} href={publicPath(lang)}>
            MPK Academy
          </Link>{" "}
          / {exam.title}
        </p>
        <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
          {exam.title}
        </h1>
        <p className="mt-4 text-lg leading-8">{exam.intro}</p>
        <p className="mt-4 text-sm text-muted-foreground">
          {t.updated} · <time dateTime={reviewed}>{date}</time>
        </p>
      </header>
      <section>
        <h2>{t.format}</h2>
        <dl className="mb-4 grid gap-3 sm:grid-cols-2">
          {t.skills.map((skill, index) => (
            <div key={skill} className="rounded-xl border bg-card p-4">
              <dt className="font-bold text-primary">{skill}</dt>
              <dd>{exam.sections[index]}</dd>
            </div>
          ))}
        </dl>
        <a
          href={
            lang === "fr" && guide === "tef-canada"
              ? "https://www.lefrancaisdesaffaires.fr/candidat/test-evaluation-francais/tef-canada/passation/"
              : examSources[guide]
          }
          className={link}
        >
          {t.source} ·{" "}
          {guide === "tef-canada"
            ? "Le français des affaires"
            : "France Éducation international"}
        </a>
      </section>
      <section>
        <h2>{t.practice}</h2>
        <blockquote
          lang="fr"
          className="border-l-4 border-primary bg-primary/5 p-5 font-medium"
        >
          {guides.en[guide].prompt}
        </blockquote>
        <p className="my-3">{exam.tip}</p>
        <Link className={link} href={publicPath(lang, "themes")}>
          {nav.themes}
        </Link>
      </section>
      <section>
        <h2>{t.compare}</h2>
        <p className="mb-3">{t.difference}</p>
        <Link className={link} href={publicPath(lang, other)}>
          {t[other].title}
        </Link>
      </section>
      <section>
        <h2>{t.nclc}</h2>
        <p className="mb-3">{t.levels}</p>
        <a
          className={link}
          href={
            lang === "fr"
              ? "https://www.canada.ca/fr/immigration-refugies-citoyennete/services/immigrer-canada/entree-express/documents/examen-linguistique.html"
              : "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/documents/language-test.html"
          }
        >
          {t.table}
        </a>
      </section>
      <section className="rounded-2xl border bg-card p-5 sm:p-8">
        <h2>{t.assessment}</h2>
        <p className="mb-5">{t.how}</p>
        <Button asChild>
          <Link href={publicPath(lang, "diagnostic")}>
            {nav.startAssessment}
          </Link>
        </Button>
      </section>
    </article>
  );
}
