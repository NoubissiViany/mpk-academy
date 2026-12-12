import { reminderCopy } from "./copy";
import type {
  ReminderContext,
  ReminderDecision,
  ReminderMessage,
} from "./types";
import {
  emailParagraph,
  escapeHtml,
  renderEmailLayout,
} from "@/lib/email/layout";
export { escapeHtml } from "@/lib/email/layout";

export function renderReminder(
  c: ReminderContext,
  decision: ReminderDecision,
  options: {
    appUrl: string;
    unsubscribeUrl: string;
    from: string;
    deliveryId: string;
    beta: boolean;
  },
): ReminderMessage {
  const fr = c.locale === "fr";
  const { subject, body, path, cta, progress, studyTip } = reminderCopy(
    c,
    decision,
    options.beta,
  );
  const goal = [c.exam, c.target === "I'm not sure" ? null : c.target]
    .filter(Boolean)
    .join(" · ");
  const greeting = fr
    ? `Bonjour${c.firstName ? ` ${c.firstName}` : ""},`
    : `Hi${c.firstName ? ` ${c.firstName}` : ""},`;
  const footer = fr
    ? "Vous recevez ce rappel selon votre activité et vos préférences MPK Academy. Se désabonner"
    : "You receive this reminder based on your activity and MPK Academy preferences. Unsubscribe";
  const url = new URL(path, options.appUrl).toString();
  const paragraphs = [greeting, goal, body, progress].filter(Boolean);
  const preferencesUrl = new URL(
    "/email-preferences",
    options.appUrl,
  ).toString();
  const html = renderEmailLayout({
    locale: c.locale,
    preheader: body,
    eyebrow: goal || (fr ? "Votre préparation" : "Your study plan"),
    title: subject,
    contentHtml:
      [greeting, body]
        .map((text) => emailParagraph(escapeHtml(text)))
        .join("") +
      (progress
        ? `<table role="presentation" class="email-panel" width="100%" cellspacing="0" cellpadding="0" style="margin:22px 0 0;background-color:#eef3ec;border:1px solid #d9ddd6;border-radius:8px"><tr><td class="email-copy" style="padding:18px 20px;font-size:15px;line-height:24px;color:#42534a">${escapeHtml(progress)}</td></tr></table>`
        : ""),
    action: { label: cta, url },
    footerHtml: `<p style="margin:0 0 10px">${fr ? "Ce rappel est lié à votre activité et aux préférences de votre compte MPK Academy." : "This reminder is based on your activity and MPK Academy account preferences."}</p><p style="margin:0"><a href="${escapeHtml(preferencesUrl)}" style="color:#12634f;text-decoration:underline">${fr ? "Gérer mes rappels" : "Manage reminders"}</a> &nbsp;·&nbsp; <a href="${escapeHtml(options.unsubscribeUrl)}" style="color:#12634f;text-decoration:underline">${fr ? "Me désabonner" : "Unsubscribe"}</a></p>`,
  });
  return {
    from: options.from,
    to: [c.email],
    subject,
    html,
    text: `${paragraphs.join("\n\n")}\n\n${cta}: ${url}\n\n${footer}: ${options.unsubscribeUrl}`,
    headers: {
      "List-Unsubscribe": `<${options.unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
    tags: [
      { name: "category", value: "study_reminder" },
      { name: "delivery_id", value: options.deliveryId },
      ...(studyTip ? [{ name: "study_tip", value: studyTip }] : []),
    ],
  };
}
