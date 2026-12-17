"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/app-provider";
import { Clock3 } from "lucide-react";
import { SimulationLaunch } from "./simulation-launch";
import { LearningSkeleton } from "@/components/learning-skeleton";
import { Progress } from "@/components/ui/progress";
import { formatTime, ListeningPlayer } from "./listening-player";
import { Button } from "@/components/ui/button";
import { mockSummaries } from "@/content/mock-summaries";
import { mockSessionEvent } from "@/app/actions/mock-session";
import { useI18n } from "@/i18n/client";
import { WritingLength } from "@/features/writing/writing-length";
import { canAdvanceWriting } from "./mock-types";
import type { MockSessionPayload } from "./mock-types";
import type { Question, ProductivePracticeTask } from "@/types/domain";
// Historical unit-test/API compatibility. Current scoring is authoritative in Supabase.
export function scoreMockComprehension(
  items: (
    | { key: string; question: Question }
    | { key: string; task: ProductivePracticeTask }
  )[],
  answers: Record<string, string>,
) {
  const q = items.filter(
    (i): i is { key: string; question: Question } => "question" in i,
  );
  return Math.round(
    (100 *
      q.filter((i) => answers[i.key] === i.question.correctAnswer).length) /
      Math.max(q.length, 1),
  );
}
// The timed session is French-only by design (Exam Mode). Only the
// pre-session unavailable notice follows the interface language.
export function ScaledMockSession() {
  const { state, hydrated } = useApp();
  const { t } = useI18n();
  if (!hydrated || !state.user) return <SimulationLaunch />;
  const exam = state.user?.goal.exam === "TCF Canada" ? "TCF" : "TEF";
  const summary = mockSummaries.find((m) => m.exam === exam)!;
  if (!summary.ready)
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-4">
        <h1 className="text-3xl font-bold">
          {t.exam.session.unavailableTitle(exam)}
        </h1>
        <p>{t.exam.session.unavailable}</p>
        <p>{t.exam.session.notOfficial}</p>
      </div>
    );
  return (
    <TimedSession
      key={`${state.user.id}:${summary.id}`}
      manifestId={summary.id}
    />
  );
}

// Browser storage is optional. The server can recover the active session
// even when privacy settings block access or a draft exceeds the quota.
type CacheName = "localStorage" | "sessionStorage";
function readCache(name: CacheName, key: string) {
  try {
    return window[name].getItem(key);
  } catch {
    return null;
  }
}
function writeCache(name: CacheName, key: string, value?: string) {
  try {
    if (value === undefined) window[name].removeItem(key);
    else window[name].setItem(key, value);
  } catch {
    // Keep the current answer in memory and continue server-side saves.
  }
}

function listeningDraftKey(session: MockSessionPayload) {
  return `mpk-mock-listening:${session.id}:${session.item?.id}`;
}

function restoreAnswer(session: MockSessionPayload, key: string) {
  const { item, state } = session;
  if (!item) return "";
  const saved = state.answers[item.id] ?? "";
  if (item.kind === "writing")
    return readCache("localStorage", `${key}:draft:${item.id}`) ?? saved;
  if (item.audio && state.consumedAudio.includes(item.id)) {
    const local = readCache("sessionStorage", listeningDraftKey(session));
    if (local && item.options?.some((option) => option.id === local))
      return local;
  }
  return saved;
}

// Let an interrupted render (or a Strict Mode remount) cancel the event
// before it contacts the server. No timer is added to the exam.
function scheduleSessionEvent(send: () => Promise<boolean>) {
  let cancelled = false;
  queueMicrotask(() => {
    if (!cancelled) void send();
  });
  return () => {
    cancelled = true;
  };
}

function TimedSession({ manifestId }: { manifestId: string }) {
  const { state } = useApp();
  const router = useRouter();
  const [session, setSession] = useState<MockSessionPayload | null>(null);
  const [message, setMessage] = useState("");
  const key = `mpk-mock-v2:${state.user?.id}:${manifestId}`;
  const [resuming, setResuming] = useState(() =>
    Boolean(readCache("localStorage", key)),
  );
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState("");
  const [clock, setClock] = useState(0);
  const [audioPath, setAudioPath] = useState<string | undefined>();
  const heading = useRef<HTMLHeadingElement>(null);
  const sessionRef = useRef(session);
  const offset = useRef(0);
  const pending = useRef(false);
  const draft = useRef("");

  const send = useCallback(
    async (
      type:
        "start" | "resume" | "answer" | "next" | "previous" | "play" | "tick",
      value?: string,
    ) => {
      if (pending.current) return false;
      pending.current = true;
      setBusy(true);
      try {
        const current = sessionRef.current;
        const id = current?.id ?? (readCache("localStorage", key) || null);
        let result = await mockSessionEvent(id, manifestId, {
          type: id && type === "start" ? "resume" : type,
          itemId: current?.item?.id,
          ...(value !== undefined ? { answer: value } : {}),
        });
        if (type === "start" && id && !result.ok && result.sessionMissing) {
          // The server reuses an active session before creating a new one.
          writeCache("localStorage", key);
          setResuming(false);
          result = await mockSessionEvent(null, manifestId, { type: "start" });
        }
        if (!result.ok) {
          setMessage(result.message);
          return false;
        }
        const next = result.data;
        offset.current = next.serverNow - Date.now();
        setClock(next.serverNow);
        setSession(next);
        sessionRef.current = next;
        setMessage("");
        writeCache("localStorage", key, next.id);
        if (
          next.item?.id !== current?.item?.id ||
          type === "resume" ||
          type === "start"
        ) {
          const restored = restoreAnswer(next, key);
          draft.current = restored;
          setAnswer(restored);
        }
        if (
          current?.item?.audio &&
          (current.item.id !== next.item?.id ||
            next.state.answers[current.item.id] ===
              readCache("sessionStorage", listeningDraftKey(current)))
        )
          writeCache("sessionStorage", listeningDraftKey(current));
        if (current?.item && next.item?.id !== current.item.id)
          writeCache("localStorage", `${key}:draft:${current.item.id}`);
        if (type === "play" && next.item?.audio?.path)
          setAudioPath(next.item.audio.path);
        else if (next.item?.id !== current?.item?.id) setAudioPath(undefined);
        if (next.state.status === "completed") {
          writeCache("localStorage", key);
          router.push(`/exam/results?assessment=${next.assessmentId}`);
        }
        return true;
      } catch {
        setMessage(
          type === "start"
            ? "Connexion interrompue. Vérifiez votre connexion Internet, puis réessayez."
            : "Connexion interrompue. Reprenez pour retrouver la session enregistrée.",
        );
        return false;
      } finally {
        pending.current = false;
        setBusy(false);
      }
    },
    [key, manifestId, router],
  );
  useEffect(() => scheduleSessionEvent(() => send("start")), [send]);
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now() + offset.current;
      setClock(now);
      const current = sessionRef.current;
      if (!current || current.state.status !== "in_progress") return;
      const deadline = Math.min(
        current.state.deadline,
        current.state.taskDeadline ?? Infinity,
      );
      if (
        current.item?.kind === "writing" &&
        now < deadline &&
        draft.current !== (current.state.answers[current.item.id] ?? "")
      ) {
        void send("answer", draft.current);
      } else if (now >= deadline) void send("tick");
    }, 500);
    return () => clearInterval(timer);
  }, [send]);

  const itemId = session?.item?.id;
  useEffect(() => {
    if (itemId) {
      heading.current?.focus({ preventScroll: true });
      heading.current
        ?.closest("main")
        ?.scrollIntoView?.({ block: "start", behavior: "instant" });
    }
  }, [itemId]);

  const consumed = Boolean(
    itemId && session?.state.consumedAudio.includes(itemId),
  );
  const secondsLeft = Math.max(
    0,
    Math.ceil(((session?.state.audioUntil ?? 0) - clock) / 1000),
  );
  const listeningLocked =
    Boolean(session?.item?.audio) && (!consumed || secondsLeft > 0);
  const pendingChoice = Boolean(
    session?.item?.audio &&
    answer &&
    session.state.answers[session.item.id] !== answer,
  );

  // The database rejects early answers. Keep only the latest choice in this
  // tab until the server's listening window closes, including across reloads.
  useEffect(() => {
    if (pendingChoice && !listeningLocked && !busy && !message)
      return scheduleSessionEvent(() => send("answer", answer));
  }, [pendingChoice, listeningLocked, busy, message, send, answer]);

  if (!session?.item) {
    if (session?.state.status === "completed")
      return (
        <div className="container-page py-5" lang="fr">
          <LearningSkeleton
            variant="results"
            label="Chargement des résultats…"
          />
        </div>
      );
    return (
      <SimulationLaunch
        resuming={resuming}
        failure={
          message && !busy
            ? { message, retry: () => void send("start") }
            : undefined
        }
      />
    );
  }
  const item = session.item;
  const section = session.manifest.sections[session.state.sectionIndex];
  const remaining = Math.max(
    0,
    Math.ceil(
      (Math.min(
        session.state.deadline,
        session.state.taskDeadline ?? Infinity,
      ) -
        clock) /
        1000,
    ),
  );
  const preparing =
    clock < session.state.taskStartedAt + (item.preparationSeconds ?? 0) * 1000;
  const position = session.state.itemIndex + 1;
  const count = section.itemIds.length;
  const skill = {
    reading: "Compréhension écrite",
    listening: "Compréhension orale",
    writing: "Expression écrite",
    speaking: "Expression orale",
  }[section.skill];
  return (
    <main
      className="mx-auto min-h-dvh max-w-3xl px-3 pb-[calc(1rem+env(safe-area-inset-bottom))] [overflow-wrap:anywhere] sm:px-6 sm:pt-5"
      lang="fr"
    >
      <header className="sticky top-0 z-10 bg-background pt-[calc(.75rem+env(safe-area-inset-top))] pb-3">
        <div className="flex items-center justify-between gap-2">
          <h1
            ref={heading}
            tabIndex={-1}
            className="text-sm font-bold outline-none sm:text-lg"
          >
            {session.manifest.exam} Canada · Simulation MPK
          </h1>
          <span
            role="timer"
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-sm font-bold tabular-nums ring-1 ring-border"
          >
            <Clock3 aria-hidden="true" className="size-4 text-primary" />
            {formatTime(remaining)}
          </span>
        </div>
        <div className="my-2 flex flex-wrap justify-between gap-1 text-sm font-semibold">
          <span>
            {skill}
            {preparing && " · Préparation"}
          </span>
          <span className="tabular-nums text-muted-foreground">
            {position} / {count}
          </span>
        </div>
        <Progress
          className="h-1.5"
          value={(100 * position) / count}
          label="Progression de la section"
        />
      </header>
      <section className="space-y-3 rounded-2xl border bg-card p-3 shadow-sm sm:space-y-5 sm:p-6">
        {message && (
          <div
            className="space-y-2 rounded-xl border border-danger/30 p-3 text-sm"
            role="alert"
          >
            <p>{message}</p>
            <Button disabled={busy} onClick={() => send("resume")}>
              Reprendre
            </Button>
          </div>
        )}
        {item.passage && (
          <blockquote className="rounded-lg border-l-4 border-primary bg-muted/50 p-3 leading-relaxed sm:p-5">
            {item.passage}
          </blockquote>
        )}
        {item.audio && (
          <ListeningPlayer
            key={item.id}
            source={audioPath}
            consumed={consumed}
            secondsLeft={secondsLeft}
            duration={item.audio.intendedDuration}
            busy={busy}
            requestPlay={() => void send("play")}
            onFinish={() => setAudioPath(undefined)}
          />
        )}
        <h2
          id="mock-prompt"
          className="text-base leading-snug font-bold whitespace-pre-line sm:text-xl"
        >
          {item.prompt}
        </h2>
        {item.options && (
          <fieldset
            aria-labelledby="mock-prompt"
            className="min-w-0 space-y-2"
            disabled={busy || remaining === 0 || (!!item.audio && !consumed)}
          >
            {item.options.map((o, index) => (
              <label
                key={o.id}
                className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-2 text-sm font-medium has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-2 has-focus-visible:ring-primary sm:gap-3 sm:p-3 sm:text-base"
              >
                <input
                  className="peer sr-only"
                  type="radio"
                  name={item.id}
                  checked={answer === o.id}
                  onChange={() => {
                    setAnswer(o.id);
                    if (item.audio)
                      writeCache(
                        "sessionStorage",
                        listeningDraftKey(session),
                        o.id,
                      );
                    else void send("answer", o.id);
                  }}
                />
                <span
                  aria-hidden="true"
                  className="grid size-7 shrink-0 place-items-center rounded-full border text-xs font-bold peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground"
                >
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{o.label}</span>
              </label>
            ))}
          </fieldset>
        )}
        {item.audio && (
          <p role="status" className="text-xs leading-5 text-muted-foreground">
            {!consumed
              ? "Lancez l’écoute pour choisir une réponse. Une seule lecture."
              : pendingChoice
                ? message
                  ? "Réponse en attente. Reprenez pour l’enregistrer."
                  : listeningLocked
                    ? "Votre choix sera enregistré après l’écoute."
                    : "Enregistrement de votre choix…"
                : answer
                  ? "Réponse enregistrée."
                  : "Vous pouvez choisir votre réponse."}
          </p>
        )}
        {item.kind === "writing" && (
          <>
            <p>
              {item.wordCount?.min}
              {item.wordCount?.max ? `–${item.wordCount.max}` : " minimum"} mots
            </p>
            <textarea
              aria-label="Votre réponse"
              aria-describedby="mock-writing-length"
              maxLength={30000}
              className="min-h-64 w-full rounded border bg-background p-4"
              value={answer}
              disabled={remaining === 0}
              onChange={(e) => {
                const value = e.target.value;
                draft.current = value;
                setAnswer(value);
                writeCache("localStorage", `${key}:draft:${item.id}`, value);
              }}
            />
            <WritingLength
              id="mock-writing-length"
              text={answer}
              range={item.wordCount}
              french
            />
            <Button disabled={busy} onClick={() => send("answer", answer)}>
              Enregistrer le brouillon
            </Button>
          </>
        )}
        {item.kind === "speaking" && (
          <>
            <p>
              Entraînement oral autonome, sans interlocuteur en direct ni
              enregistrement.
            </p>
            <Button
              disabled={busy || preparing}
              onClick={() => send("answer", "self_practice_completed")}
            >
              Marquer la réponse orale terminée
            </Button>
          </>
        )}
        {item.kind === "writing" &&
          section.navigation === "free" &&
          session.state.itemIndex === section.itemIds.length - 1 &&
          !canAdvanceWriting(session, answer) && (
            <p role="status">
              Chaque texte doit atteindre son minimum avant de terminer cette
              section. Vous pouvez revenir aux tâches précédentes.
            </p>
          )}
      </section>
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        {section.navigation === "free" && (
          <Button
            variant="secondary"
            disabled={busy || session.state.itemIndex === 0}
            onClick={async () => {
              if (item.kind === "writing" && !(await send("answer", answer)))
                return;
              await send("previous");
            }}
          >
            Précédent
          </Button>
        )}
        <Button
          className="sm:ml-auto sm:min-w-40"
          disabled={
            busy ||
            preparing ||
            remaining === 0 ||
            listeningLocked ||
            !!audioPath ||
            pendingChoice ||
            !canAdvanceWriting(session, answer)
          }
          onClick={async () => {
            if (item.kind === "writing" && !(await send("answer", answer)))
              return;
            await send("next");
          }}
        >
          {session.state.itemIndex === section.itemIds.length - 1
            ? "Terminer cette section"
            : "Suivant"}
        </Button>
      </div>
      <footer className="mt-4 space-y-1 text-xs leading-5 text-muted-foreground">
        {item.kind === "writing" && (
          <p>Les réponses écrites sont enregistrées automatiquement.</p>
        )}
        {position === count && (
          <p>Terminer une section la verrouille définitivement.</p>
        )}
        <p>{session.manifest.disclaimer}</p>
      </footer>
    </main>
  );
}
