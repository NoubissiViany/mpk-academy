"use client";

import {
  BookOpen,
  CircleAlert,
  Headphones,
  History,
  RotateCw,
  Wifi,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";

type LaunchProps = {
  resuming?: boolean;
  failure?: { message: string; retry: () => void };
};

function Preparation({ resuming }: { resuming: boolean }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), 8000);
    return () => window.clearTimeout(timer);
  }, []);

  const Icon = resuming ? History : BookOpen;
  return (
    <>
      <div
        className="relative mx-auto grid size-24 place-items-center rounded-full bg-primary/5 text-primary sm:size-28"
        aria-hidden="true"
      >
        <span className="absolute inset-0 rounded-full border-[3px] border-primary/10! border-t-primary! motion-safe:animate-spin motion-safe:[animation-duration:1.6s]" />
        <span className="grid size-16 place-items-center rounded-full bg-primary/10 sm:size-20">
          <Icon className="size-8 sm:size-9" strokeWidth={1.7} />
        </span>
      </div>
      <div role="status" aria-atomic="true" className="mt-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
          {resuming
            ? "Reprise de votre simulation"
            : "Préparation de votre simulation"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-pretty text-muted-foreground sm:text-base">
          {slow
            ? "Le chargement prend un peu plus de temps que prévu. Gardez cette page ouverte."
            : resuming
              ? "Vous retrouverez automatiquement votre session en cours."
              : "La simulation s’ouvrira automatiquement dès qu’elle sera prête."}
        </p>
      </div>
      <ul className="mt-6 space-y-3 rounded-2xl bg-primary/5 p-4 text-left text-sm leading-5 font-medium sm:mt-8 sm:p-5">
        <li className="flex items-center gap-3">
          <Headphones
            className="size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          Préparez vos écouteurs.
        </li>
        <li className="flex items-center gap-3">
          <Wifi className="size-5 shrink-0 text-primary" aria-hidden="true" />
          Vérifiez votre connexion Internet.
        </li>
      </ul>
    </>
  );
}

export function SimulationLaunch({ resuming = false, failure }: LaunchProps) {
  const { state } = useApp();
  const exam = state.user?.goal.exam;
  return (
    <main
      lang="fr"
      className="focus-shell grid min-h-dvh place-items-center bg-primary/[.025] px-3 py-[max(1rem,env(safe-area-inset-top),env(safe-area-inset-bottom))] sm:px-6"
    >
      <div className="w-full max-w-md rounded-3xl border border-primary/15 bg-card p-5 text-center shadow-xl shadow-primary/5 sm:p-8">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-2 border-b pb-4 sm:mb-9 sm:pb-5">
          <span className="text-sm font-bold">
            <span className="text-lg font-black tracking-tight">MPK</span>{" "}
            <span className="text-primary">Academy</span>
          </span>
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
            {exam === "TEF Canada" || exam === "TCF Canada"
              ? exam
              : "Simulation"}
          </span>
        </div>
        {failure ? (
          <>
            <div role="alert">
              <span className="mx-auto grid size-20 place-items-center rounded-full bg-danger/10 text-danger">
                <CircleAlert className="size-9" aria-hidden="true" />
              </span>
              <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
                Impossible d’ouvrir la simulation
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                {failure.message}
              </p>
            </div>
            <div className="mt-6 grid gap-3">
              <Button onClick={failure.retry} size="lg">
                <RotateCw className="size-4" aria-hidden="true" /> Réessayer
              </Button>
              <Button asChild variant="secondary">
                <Link href="/exam/setup">Retour aux instructions</Link>
              </Button>
            </div>
          </>
        ) : (
          <Preparation resuming={resuming} />
        )}
      </div>
    </main>
  );
}
