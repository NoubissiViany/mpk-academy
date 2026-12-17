"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hasPlanFeature } from "@/config/product";
import { useI18n } from "@/i18n/client";
import { lessonTitle } from "@/i18n/format";
import { requiredFeatureForPath } from "@/lib/domain/access";
import type { TodayStep } from "@/lib/domain/today";
import type { PlanAccess } from "@/types/domain";
import { todayStepAction } from "./next-study-action";

const sections = [
  "learn",
  "practice",
  "mistakes",
  "exam",
  "progress",
  "settings",
] as const;

// Mounted after learner hydration and keyed by account in DashboardView.
export function StartGuide({
  userId,
  access,
  next,
}: {
  userId: string;
  access: PlanAccess;
  next: TodayStep | null;
}) {
  const { t, locale } = useI18n();
  const copy = t.dashboard.guide;
  const key = `mpk-academy:dashboard-guide:v1:${userId}`;
  const [hidden, setHidden] = useState(() => {
    try {
      return localStorage.getItem(key) === "hidden";
    } catch {
      return false;
    }
  });
  function toggle() {
    setHidden(!hidden);
    try {
      if (hidden) localStorage.removeItem(key);
      else localStorage.setItem(key, "hidden");
    } catch {
      // Storage can be disabled. Keep the control usable for this visit.
    }
  }
  const topics = sections.filter((section) => {
    const feature = requiredFeatureForPath("/" + section);
    return !feature || hasPlanFeature(access, feature);
  });
  const history = (["writing", "speaking"] as const).filter((skill) => {
    const feature = requiredFeatureForPath("/" + skill);
    return feature && hasPlanFeature(access, feature);
  });
  return (
    <section aria-label={copy.label} className="mb-5">
      <div
        className={
          hidden
            ? ""
            : "rounded-2xl border border-primary/25 bg-primary/5 px-5 py-4"
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!hidden && (
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Compass className="size-5 text-primary" aria-hidden="true" />
              {next ? copy.start : t.ux.plan.completed}
            </h2>
          )}
          <Button
            variant={hidden ? "secondary" : "ghost"}
            size="sm"
            onClick={toggle}
            aria-expanded={!hidden}
          >
            {hidden && <Compass className="size-4" aria-hidden="true" />}
            {hidden ? copy.show : copy.hide}
          </Button>
        </div>
        {!hidden && (
          <>
            <div className="mt-2 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-sm leading-6">
                {next
                  ? next.kind === "lesson"
                    ? copy.lesson(lessonTitle(locale, next.lesson))
                    : copy[next.kind]
                  : t.ux.plan.completedBody}
              </p>
              <Button
                asChild
                className="h-auto w-full py-3 sm:w-auto sm:shrink-0 sm:max-w-[48%]"
              >
                <Link
                  href={next?.href ?? "/progress"}
                  aria-label={
                    next
                      ? `${copy.start} · ${todayStepAction(next, t)}`
                      : undefined
                  }
                >
                  {next
                    ? todayStepAction(next, t)
                    : t.account.shell.nav.progress}
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <details className="group mt-4 border-t border-primary/20">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 pt-2 text-sm font-bold text-primary">
                {copy.explore}
                <ChevronDown
                  className="size-4 shrink-0 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                {topics.map((section) => (
                  <li key={section}>
                    <Link
                      href={`/${section}`}
                      className="block h-full rounded-xl border bg-card p-4 text-sm hover:border-primary"
                    >
                      <span className="flex items-center gap-2 font-bold text-primary">
                        {t.account.shell.nav[section]}{" "}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </span>
                      <span className="mt-1 block leading-6">
                        {section === "practice"
                          ? copy.practiceHelp
                          : copy[section]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-3 text-sm leading-6">
                <p>
                  <strong>{copy.feedback}</strong> {copy.feedbackBody}{" "}
                  {history.length > 0 && copy.history}{" "}
                  {history.map((skill) => (
                    <Link
                      key={skill}
                      className="mr-3 inline-block font-semibold text-primary underline underline-offset-4"
                      href={`/${skill}`}
                    >
                      {t.practice.skills[skill]}
                    </Link>
                  ))}
                </p>
                <Link
                  className="inline-block font-semibold text-primary underline underline-offset-4"
                  href="/diagnostic/results"
                >
                  {copy.results}
                </Link>
              </div>
            </details>
          </>
        )}
      </div>
    </section>
  );
}
