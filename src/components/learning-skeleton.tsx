import { cn } from "@/lib/utils";

type LearningSkeletonProps = {
  variant: "dashboard" | "exam" | "assessment" | "results" | "overview";
  label?: string;
};

export function LearningSkeleton({ variant, label }: LearningSkeletonProps) {
  const exam = variant === "exam";
  const question = exam || variant === "assessment";
  return (
    <div
      className={cn(
        "mx-auto w-full",
        question && "max-w-3xl",
        exam && "px-3 pt-4 sm:px-6 sm:pt-8",
      )}
      lang={exam ? "fr" : undefined}
    >
      <p
        role="status"
        className="mb-3 flex items-center gap-2 text-sm font-semibold text-muted-foreground"
      >
        <span
          aria-hidden="true"
          className="size-4 rounded-full border-2 border-primary border-t-transparent motion-safe:animate-spin"
        />
        {label ?? "Chargement de la simulation…"}
      </p>
      <div
        aria-hidden="true"
        aria-busy="true"
        className="space-y-4 motion-safe:animate-pulse"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="h-6 w-1/2 max-w-80 rounded-lg bg-muted" />
          {exam && <div className="h-7 w-20 rounded-full bg-muted" />}
        </div>
        {question ? (
          <>
            <div className="h-1.5 rounded-full bg-muted" />
            <div className="space-y-3 rounded-2xl border bg-card p-3 sm:p-6">
              <div className="h-12 rounded-lg bg-primary/5" />
              <div className="h-5 w-4/5 rounded bg-muted" />
              {[1, 2, 3, 4].map((row) => (
                <div
                  className="flex min-h-12 items-center gap-3 rounded-xl border px-3"
                  key={row}
                >
                  <div className="size-7 rounded-full bg-muted" />
                  <div
                    className={cn(
                      "h-3 rounded bg-muted",
                      row % 2 ? "w-2/3" : "w-1/2",
                    )}
                  />
                </div>
              ))}
            </div>
            <div className="ml-auto h-11 rounded-xl bg-primary/10 sm:w-40" />
          </>
        ) : (
          <>
            <div className="h-4 w-3/4 max-w-xl rounded bg-muted" />
            <div
              className={cn(
                "grid gap-4 sm:grid-cols-2",
                variant === "dashboard" && "lg:grid-cols-[1.25fr_.75fr]",
              )}
            >
              {[1, 2].map((card) => (
                <div
                  key={card}
                  className="space-y-4 rounded-2xl border bg-card p-4 sm:p-6"
                >
                  <div className="h-4 w-1/2 rounded bg-muted" />
                  {variant === "results" && card === 1 ? (
                    <div className="h-14 w-28 rounded-xl bg-primary/10" />
                  ) : (
                    [1, 2, 3].map((row) => (
                      <div key={row} className="h-3 rounded-full bg-muted" />
                    ))
                  )}
                  <div className="h-3 w-2/3 rounded bg-muted" />
                </div>
              ))}
            </div>
            {variant === "dashboard" && (
              <div className="h-2 rounded-full bg-primary/10" />
            )}
            <div
              className={cn(
                "grid gap-3",
                variant !== "results" && "sm:grid-cols-2",
              )}
            >
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="rounded-xl border bg-card p-4">
                  <div className="h-4 w-2/3 rounded bg-muted" />
                  {variant !== "results" && (
                    <div className="mt-5 h-2 rounded bg-muted" />
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
