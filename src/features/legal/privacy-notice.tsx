import type { Locale } from "@/types/domain";

// Describes current behaviour only. Update this notice, and bump
// `privacyNoticeVersion`, before adding third-party analytics or recordings.
// Changes to the AI feedback section also bump `aiFeedbackNoticeVersion`, so
// learners agree again. First-party funnel counts are described under "collect".

type Section = { title: string; paragraphs?: string[]; items?: string[] };
type Notice = {
  title: string;
  updated: string;
  intro: string;
  sections: Section[];
};

function notice(locale: Locale, contact: string): Notice {
  if (locale === "fr")
    return {
      title: "Avis de confidentialité",
      updated: "Dernière mise à jour : 26 novembre 2026",
      intro:
        "MPK Academy est un outil indépendant de préparation au TEF Canada et au TCF Canada, actuellement en bêta fermée. Cet avis explique quels renseignements nous recueillons, pourquoi, et comment vous pouvez les contrôler.",
      sections: [
        {
          title: "Ce que nous recueillons",
          items: [
            "Compte : prénom, nom, adresse courriel et mot de passe (le mot de passe est géré par notre fournisseur d’authentification ; nous ne le voyons jamais).",
            "Objectif : l’examen visé, l’objectif NCLC, la date visée et votre langue préférée.",
            "Apprentissage : vos réponses à l’évaluation et aux exercices, vos résultats, vos erreurs, votre progression dans les leçons, les textes que vous enregistrez en expression écrite et, si vous l’avez demandée, la correction par IA de vos textes et de vos réponses orales (transcription, débit et pauses, correction, y compris les corrections que vous signalez comme fausses).",
            "Bêta : le code d’invitation utilisé et la période d’accès.",
            "Technique : des témoins essentiels (session de connexion et langue) et, en cas d’erreur, une référence technique sans le contenu de vos réponses ni votre mot de passe.",
            "Statistiques de fréquentation : nous comptons combien de visiteurs atteignent quelques étapes clés (par exemple, commencer l’évaluation), sous forme de totaux quotidiens par langue qui ne vous identifient jamais. Un repère enregistré dans votre navigateur évite seulement de vous compter deux fois le même jour. Les navigateurs qui envoient le signal « Do Not Track » ou « Global Privacy Control » ne sont pas comptés.",
          ],
        },
        {
          title: "Rappels d’étude",
          paragraphs: [
            "Les rappels sont activés pour les comptes vérifiés et peuvent être désactivés dans les Paramètres, sur /email-preferences ou par le lien de désabonnement de chaque rappel. Nous utilisons votre prénom, votre langue, votre date d’examen facultative, votre examen et votre objectif, votre plan d’étude, votre progression, la présence d’un brouillon en cours et votre dernière activité pour personnaliser ces courriels envoyés par Resend.",
            "Lors de vos visites connectées, nous enregistrons au plus une fois toutes les dix minutes votre dernière présence et votre fuseau horaire, sans historique des pages consultées. Vous pouvez choisir un fuseau manuellement. Les rappels arrivent vers 18 h, au maximum trois fois sur sept jours, espacés d’au moins 48 heures. Les rappels de reprise sont prévus après 3, 7 et 14 jours d’inactivité, puis suspendus jusqu’à votre retour. Les rappels liés au programme et à l’examen continuent, au maximum une fois par semaine après 30 jours d’inactivité.",
            "Les journaux de livraison et événements de rappel sont supprimés après 30 jours. Les compteurs de volume sans identité sont conservés pour les quotas. Les adresses ayant fait l’objet d’un rebond ou d’une plainte restent sur une liste d’exclusion afin d’éviter de nouveaux envois ; vous pouvez nous contacter pour les faire examiner. Les préférences et la dernière activité restent associées à votre compte jusqu’à sa suppression.",
          ],
        },
        {
          title: "Ce que nous ne faisons pas",
          items: [
            "Nous ne conservons jamais votre voix. Si vous enregistrez une réponse orale pour obtenir une correction, l’enregistrement est transcrit puis supprimé ; sinon, l’expression orale reste un auto-entraînement sans enregistrement.",
            "Nous n’utilisons pas de témoins publicitaires et ne vendons pas vos renseignements.",
            "Nous n’envoyons rien à un service d’intelligence artificielle, sauf un texte ou un enregistrement pour lequel vous demandez une correction par IA après l’avoir acceptée.",
          ],
        },
        {
          title: "Correction par IA de l’écrit et de l’oral",
          items: [
            "Uniquement avec votre accord, lorsque vous demandez une correction : nous envoyons votre texte ou votre enregistrement, la tâche, votre examen et votre objectif, ainsi que la langue de l’interface à Groq (États-Unis), qui transcrit les enregistrements et rédige la correction. Votre nom et votre adresse courriel ne sont pas envoyés.",
            "Votre enregistrement n’existe chez MPK que le temps de la transcription : il n’est jamais stocké. Nous avons activé le réglage « Zero Data Retention » de Groq : Groq ne conserve ni votre texte, ni le son, ni la transcription, y compris pour la surveillance des abus.",
            "Nous conservons votre texte ou la transcription de votre réponse, vos mesures de débit et de pauses, et la correction dans votre compte pour que vous puissiez les revoir et les comparer.",
            "Vous pouvez retirer votre accord à tout moment dans les Paramètres. Les textes déjà corrigés restent dans votre compte jusqu’à ce que vous nous demandiez de les supprimer.",
            "La correction par IA peut se tromper. C’est une aide à l’entraînement, jamais un résultat officiel.",
          ],
        },
        {
          title: "Pourquoi nous les utilisons",
          paragraphs: [
            "Pour créer et sécuriser votre compte, calculer vos résultats, recommander vos prochaines activités, vous envoyer les courriels liés au compte (confirmation, réinitialisation du mot de passe) et corriger les problèmes techniques.",
          ],
        },
        {
          title: "Où sont stockées vos données",
          paragraphs: [
            "Vos données sont stockées chez Supabase (base de données et authentification). Le site est hébergé par Vercel, les courriels du compte et les rappels sont envoyés par Resend et, si vous l’acceptez, la transcription et la correction de vos réponses sont réalisées par Groq. Ces fournisseurs peuvent traiter des données à l’extérieur du Canada.",
          ],
        },
        {
          title: "Conservation",
          items: [
            "Vos données d’apprentissage terminées sont conservées tant que votre compte existe.",
            "Les brouillons conservent vos premières réponses vérifiées pour rétablir les corrections. Les brouillons d’évaluation sont enregistrés automatiquement : dans ce navigateur pour les visiteurs, dans le compte Supabase pour les personnes connectées. Ils expirent sept jours après la dernière modification et sont supprimés après la fin de l’évaluation ou un redémarrage confirmé. Les brouillons expirés du serveur sont nettoyés chaque jour. Aucun brouillon n’est envoyé à un service d’IA.",
            "Les références d’erreurs techniques sont supprimées automatiquement après 30 jours.",
            "À la fin de la bêta, nous vous informerons avant toute modification de vos données ou de votre accès.",
          ],
        },
        {
          title: "Vos droits",
          paragraphs: [
            `Vous pouvez demander l’accès à vos renseignements, leur correction ou la suppression de votre compte et de vos données en écrivant à ${contact}. Nous répondons dans un délai de 30 jours.`,
          ],
        },
        {
          title: "Ce que MPK Academy n’est pas",
          paragraphs: [
            "MPK Academy n’est ni un organisme officiel du TEF ou du TCF, ni un conseiller en immigration. Nos résultats sont des indicateurs d’entraînement et ne prédisent aucun résultat officiel.",
          ],
        },
      ],
    };
  return {
    title: "Privacy notice",
    updated: "Last updated: November 26, 2026",
    intro:
      "MPK Academy is an independent TEF Canada and TCF Canada preparation tool, currently in a closed beta. This notice explains what we collect, why, and how you control it.",
    sections: [
      {
        title: "What we collect",
        items: [
          "Account: first name, last name, email address, and password (your password is handled by our authentication provider; we never see it).",
          "Goal: your target exam, NCLC target, target date, and preferred language.",
          "Learning: your assessment and practice answers, results, mistakes, lesson progress, any writing you save in practice, and, when you ask for it, AI feedback on your writing and spoken answers (transcript, pace and pauses, feedback, and corrections you report as wrong).",
          "Beta: the invite code you used and your access period.",
          "Technical: essential cookies (sign-in session and language) and, when something fails, a technical reference that never includes your answers or password.",
          "Usage counts: we count how many visitors reach a few key steps (for example, starting the assessment), as daily totals per language that never identify you. A marker stored in your browser only prevents counting you twice on the same day. Browsers that send Do Not Track or Global Privacy Control are not counted.",
        ],
      },
      {
        title: "Study reminders",
        paragraphs: [
          "Reminders are enabled for verified accounts. Turn them off in Settings, at /email-preferences, or using the unsubscribe link in each reminder. We use your first name, language, optional exam date, exam and target, study plan, progress, whether you have an active assessment draft and your latest activity to personalize these emails sent by Resend.",
          "During signed-in visits we record your latest presence and time zone at most once every ten minutes, without a history of pages visited. You can choose a time zone manually. Reminders arrive around 6 p.m., at most three times in seven days and at least 48 hours apart. Inactivity reminders are scheduled after 3, 7 and 14 days, then pause until you return. Exam and weekly plan reminders continue, at most once a week after 30 days of inactivity.",
          "Reminder delivery logs and events are deleted after 30 days. Volume counters without identities are retained for quotas. Addresses with bounces or complaints remain on a suppression list to prevent further sends; contact us to have these reviewed. Preferences and your latest activity remain associated with your account until deletion.",
        ],
      },
      {
        title: "What we don't do",
        items: [
          "We never store your voice. If you record a spoken answer for feedback, the recording is transcribed and then deleted; otherwise speaking practice remains self-practice without recording.",
          "We do not use advertising cookies and we do not sell your information.",
          "We do not send anything to an AI service, except a text or recording you ask to have reviewed by AI after agreeing to it.",
        ],
      },
      {
        title: "AI feedback on writing and speaking",
        items: [
          "Only with your agreement, when you ask for feedback: we send your text or recording, the task, your exam and target, and your interface language to Groq (United States), which transcribes recordings and writes the feedback. Your name and email are not sent.",
          "Your recording exists at MPK only while it is transcribed: it is never stored. We have turned on Groq’s Zero Data Retention setting, so Groq does not keep your text, audio, or transcript, including for abuse monitoring.",
          "We keep your text or the transcript of your answer, your pace and pause measures, and the feedback in your account so you can review and compare them.",
          "You can withdraw your agreement at any time in Settings. Texts already reviewed stay in your account until you ask us to delete them.",
          "AI feedback can be wrong. It is a practice aid, never an official result.",
        ],
      },
      {
        title: "Why we use it",
        paragraphs: [
          "To create and secure your account, calculate your results, recommend your next activities, send account emails (confirmation, password reset), and fix technical problems.",
        ],
      },
      {
        title: "Where your data is stored",
        paragraphs: [
          "Your data is stored with Supabase (database and authentication). The site is hosted by Vercel, account emails and reminders are sent by Resend, and, if you agree, your answers are transcribed and reviewed by Groq. These providers may process data outside Canada.",
        ],
      },
      {
        title: "How long we keep it",
        items: [
          "Learning data is kept for as long as your account exists.",
          "Unfinished assessments expire after seven days without edits. Drafts include your first checked answers so corrections can be restored. Guest drafts stay in this browser. Signed-in drafts are stored securely in Supabase to continue on another device and are removed when submitted or discarded.",
          "Technical error references are deleted automatically after 30 days.",
          "When the beta ends, we will tell you before anything changes to your data or access.",
        ],
      },
      {
        title: "Your rights",
        paragraphs: [
          `You can ask to access or correct your information, or to delete your account and data, by emailing ${contact}. We reply within 30 days.`,
        ],
      },
      {
        title: "What MPK Academy is not",
        paragraphs: [
          "MPK Academy is not an official TEF or TCF organization or an immigration adviser. Our results are practice indicators and do not predict official scores.",
        ],
      },
    ],
  };
}

export function PrivacyNotice({
  locale,
  contactEmail,
}: {
  locale: Locale;
  contactEmail: string | null;
}) {
  const fallback =
    locale === "fr"
      ? "l’adresse qui vous a envoyé votre invitation"
      : "the address that sent your invite";
  const content = notice(locale, contactEmail ?? fallback);
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-4xl font-bold tracking-tight">{content.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{content.updated}</p>
      <p className="mt-6 text-lg leading-8">{content.intro}</p>
      {content.sections.map((section) => (
        <section key={section.title} className="mt-9">
          <h2 className="text-xl font-bold">{section.title}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="mt-3 leading-7 text-muted-foreground">
              {paragraph}
            </p>
          ))}
          {section.items && (
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-muted-foreground">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </article>
  );
}
