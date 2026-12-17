"use client";

import { usePathname } from "next/navigation";
import { LearningSkeleton } from "@/components/learning-skeleton";
import { useI18n } from "@/i18n/client";

export default function Loading() {
  const results = usePathname() === "/diagnostic/results";
  const { t } = useI18n();
  return (
    <div className="container-page py-4 sm:py-12">
      <LearningSkeleton
        variant={results ? "results" : "assessment"}
        label={
          results ? t.diagnostic.results.loading : t.diagnostic.intro.loading
        }
      />
    </div>
  );
}
