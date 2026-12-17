"use client";
import { useI18n } from "@/i18n/client";

export function AssessmentSteps({ step }: { step: 1 | 2 | 3 | 4 }) {
  const { t } = useI18n();
  return (
    <ol
      className="mb-4 grid grid-cols-4 gap-1 sm:mb-6 sm:gap-2"
      aria-label={t.ux.stageLabel}
    >
      {t.ux.stages.map((label, index) => (
        <li
          key={label}
          aria-current={index + 1 === step ? "step" : undefined}
          className={`min-w-0 border-t-4 pt-2 text-center text-xs font-semibold [overflow-wrap:anywhere] sm:text-left sm:text-sm ${index + 1 <= step ? "border-primary text-primary" : "border-muted text-muted-foreground"}`}
        >
          <span className="hidden sm:inline" aria-hidden="true">
            {index + 1}.{" "}
          </span>
          {label}
        </li>
      ))}
    </ol>
  );
}
