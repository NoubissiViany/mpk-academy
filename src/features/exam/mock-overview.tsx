"use client";
import Link from "next/link";
import { useApp } from "@/components/providers/app-provider";
import { LockedContent, ModeBadge, PageHeader } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { mockSummaries } from "@/content/mock-summaries";
import { useI18n } from "@/i18n/client";
import { canAccessExam } from "@/lib/domain/access";
export function MockOverview() {
  const { state } = useApp();
  const { t } = useI18n();
  const copy = t.exam.overview;
  if (!canAccessExam(state.planAccess))
    return (
      <>
        <PageHeader
          eyebrow={copy.eyebrow}
          title={copy.lockedTitle}
          description={copy.lockedDescription}
        />
        <LockedContent title={copy.unlock} />
      </>
    );
  const exam = state.user?.goal.exam === "TCF Canada" ? "TCF" : "TEF";
  const mock = mockSummaries.find((m) => m.exam === exam)!;
  return (
    <>
      <PageHeader
        eyebrow={`${exam} Canada`}
        title={copy.title}
        description={copy.description}
        action={<ModeBadge mode="exam" />}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {mock.sections.map((section) => (
          <Card key={section.skill}>
            <CardContent className="pt-6">
              <h2 className="text-xl font-bold">
                {t.practice.skills[section.skill]}
              </h2>
              <p className="mt-3">
                {(["reading", "listening"].includes(section.skill)
                  ? copy.questions
                  : copy.tasks)(section.count, section.durationSeconds / 60)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <CardContent className="space-y-4 pt-6">
          <h2 className="text-xl font-bold">{copy.mockTitle(exam)}</h2>
          <p>
            {copy.totalMinutes(
              mock.sections.reduce((n, s) => n + s.durationSeconds, 0) / 60,
            )}
          </p>
          <p>{copy.productiveNote}</p>
          {!mock.ready && <p role="status">{copy.audioPending}</p>}
          <Button asChild>
            <Link href="/exam/setup">{copy.reviewFormat}</Link>
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
// The setup screen is French-first like the exam itself (Exam Mode).
export function MockSetup() {
  const { state } = useApp();
  const { t } = useI18n();
  const exam = state.user?.goal.exam === "TCF Canada" ? "TCF" : "TEF";
  const mock = mockSummaries.find((m) => m.exam === exam)!;
  if (!canAccessExam(state.planAccess))
    return <LockedContent title={t.exam.overview.unlock} />;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow={`${exam} Canada`}
        title="Simulation MPK"
        description="Simulation d’entraînement indépendante, et non examen officiel."
      />
      <section lang="fr" className="rounded-2xl border bg-card p-5">
        <h2 className="text-xl font-bold">Avant de commencer</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-6">
          <li>
            <strong>Écoute.</strong> Vérifiez le volume de vos écouteurs. Chaque
            enregistrement passe une seule fois, sans retour possible.
          </li>
          <li>
            <strong>Lecture.</strong> Vous pouvez revoir vos réponses dans la
            section en cours.
          </li>
          <li>
            <strong>Écrit et oral.</strong>{" "}
            {exam === "TEF"
              ? "Écrit A : 25 min, 80 mots minimum. Écrit B : 35 min, 200 mots minimum. Oral A : 5 min. Oral B : 10 min."
              : "Écrit : 60 min partagées, 60–120 / 120–150 / 120–180 mots. Oral : 2 min / 5 min 30 (dont 2 min de préparation) / 4 min 30."}
          </li>
          <li>
            Les sections terminées sont verrouillées. Les corrections, les
            explications et les modèles seront disponibles à la fin de la
            simulation.
          </li>
        </ul>
      </section>
      {mock.ready ? (
        <Button asChild>
          <Link href="/exam/session">Commencer la simulation</Link>
        </Button>
      ) : (
        <>
          <Button disabled>{t.exam.setup.unavailable}</Button>
          <p>
            Les transcriptions restent disponibles pour un entraînement
            clairement identifié dans Practice.
          </p>
        </>
      )}
    </div>
  );
}
