"use client";

import {
  canSubmitWriting,
  type WritingRange,
} from "@/lib/domain/writing-checks";
import { WritingLength } from "./writing-length";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

import {
  requestWritingFeedbackAction,
  setAiFeedbackConsentAction,
} from "@/app/actions/writing";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { aiFeedbackNoticeVersion } from "@/config/privacy";
import { useI18n } from "@/i18n/client";

/** Asks once for agreement before any writing goes to the AI provider. */
export function AiConsent({ onAccepted }: { onAccepted?: () => void }) {
  const { t } = useI18n();
  const { setState } = useApp();
  const copy = t.writing.consent;
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const accept = async () => {
    setError(undefined);
    setSaving(true);
    const result = await setAiFeedbackConsentAction(true).catch(() => null);
    setSaving(false);
    if (!result) {
      setError(t.common.errors.unavailable);
      return;
    }
    if (!result.ok) return setError(result.message);
    setState((current) =>
      current.user
        ? {
            ...current,
            user: {
              ...current.user,
              aiFeedbackConsent: {
                version: aiFeedbackNoticeVersion,
                at: new Date().toISOString(),
              },
            },
          }
        : current,
    );
    onAccepted?.();
  };
  return (
    <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
      <h3 className="font-bold">{copy.title}</h3>
      <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-6">
        {copy.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <label className="mt-4 flex items-start gap-3 text-sm font-semibold">
        <input
          type="checkbox"
          className="mt-1 size-4 accent-primary"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
        />
        {copy.agree}
      </label>
      {error && (
        <p
          role="alert"
          className="text-sm text-danger [overflow-wrap:anywhere]"
        >
          {error}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button disabled={!agreed || saving} onClick={accept}>
          {saving ? t.common.saving : copy.confirm}
        </Button>
        <Link
          href="/privacy"
          className="text-sm font-semibold text-primary hover:underline"
        >
          {copy.privacy}
        </Link>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{copy.withdraw}</p>
    </div>
  );
}

/** Sends a text for AI feedback and opens its feedback page. */
export function RequestAiFeedback({
  taskId,
  range,
  text,
  parentId,
  practice,
  disabled,
  compact,
  label,
}: {
  taskId: string;
  range: WritingRange;
  text: string;
  parentId?: string;
  practice?: { submissionId: string; durationSeconds: number };
  disabled?: boolean;
  /** Only the button (or the consent step), without the explanation. */
  compact?: boolean;
  label?: string;
}) {
  const { t } = useI18n();
  const { state } = useApp();
  const router = useRouter();
  const copy = t.writing.cta;
  const [clientKey] = useState(() => crypto.randomUUID());
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const consented =
    state.user?.aiFeedbackConsent?.version === aiFeedbackNoticeVersion;

  const send = async () => {
    if (!canSubmitWriting(text, range)) return;
    setError(undefined);
    setSending(true);
    const result = await requestWritingFeedbackAction({
      taskId,
      text,
      clientKey,
      parentId: parentId ?? null,
      practice,
    }).catch(() => null);
    if (!result) {
      setSending(false);
      setError(t.common.errors.unavailable);
      return;
    }
    if (!result.ok) {
      setSending(false);
      return setError(
        result.reference
          ? t.common.errorReference(result.message, result.reference)
          : result.message,
      );
    }
    router.push(`/writing/${result.id}`);
  };

  return (
    <div className="space-y-4">
      {!compact && (
        <div className="flex items-start gap-3">
          <Sparkles
            className="mt-0.5 size-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-bold">{copy.title}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {copy.body}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{copy.limit}</p>
          </div>
        </div>
      )}
      <WritingLength text={text} range={range} />
      {error && (
        <p
          role="alert"
          className="text-sm text-danger [overflow-wrap:anywhere]"
        >
          {error}
        </p>
      )}
      {consented ? (
        <Button
          disabled={disabled || sending || !canSubmitWriting(text, range)}
          onClick={send}
        >
          {sending ? copy.sending : (label ?? copy.button)}
        </Button>
      ) : (
        <AiConsent />
      )}
    </div>
  );
}
