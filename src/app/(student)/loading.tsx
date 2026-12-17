"use client";

import { usePathname } from "next/navigation";
import { LearningSkeleton } from "@/components/learning-skeleton";
import { SimulationLaunch } from "@/features/exam/simulation-launch";
import { useI18n } from "@/i18n/client";

export default function Loading() {
  const path = usePathname();
  const { t } = useI18n();
  if (path === "/dashboard")
    return <LearningSkeleton variant="dashboard" label={t.dashboard.loading} />;
  if (path === "/exam/session") return <SimulationLaunch />;
  return (
    <LearningSkeleton
      variant={
        path.endsWith("/results")
          ? "results"
          : path === "/practice/session"
            ? "assessment"
            : "overview"
      }
      label={t.common.loading}
    />
  );
}
