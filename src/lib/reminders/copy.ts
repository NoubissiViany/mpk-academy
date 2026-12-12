import type { ReminderContext, ReminderDecision } from "./types";

type Tip = { subject: string; body: string };
type Step = { path: string; cta: string; tips: [Tip, Tip, Tip] };

// Use the same account gates as onboarding. The protected dashboard entry
// preserves sign-in before resuming an account draft or loading saved results.
function nextStep(c: ReminderContext, beta: boolean): Step {
  const fr = c.locale === "fr";
  if (beta && !c.hasAccess)
    return {
      path: "/beta",
      cta: fr ? "Activer mon accès" : "Activate beta access",
      tips: fr
        ? [
            {
              subject: "Vous avez un code d’invitation ?",
              body: "Saisissez votre code dans votre compte pour accéder au programme. Votre tableau de bord vous guidera après l’évaluation.",
            },
            {
              subject: "Que trouve-t-on après l’évaluation ?",
              body: "Avec une invitation active, vous pourrez passer de vos résultats à un tableau de bord avec des leçons et des exercices.",
            },
            {
              subject: "Commencez à votre rythme",
              body: "Si vous avez une invitation valide, activez votre accès quand vous aurez un moment. Vous pourrez ensuite préparer votre examen à votre rythme.",
            },
          ]
        : [
            {
              subject: "Have a beta invitation code?",
              body: "Enter your code in your account to access the program. Once you finish the assessment, your dashboard will guide you through practice.",
            },
            {
              subject: "What comes after the assessment?",
              body: "With an active invitation, you can go from your results to a dashboard with lessons and practice activities.",
            },
            {
              subject: "Start when you’re ready",
              body: "If you have a valid invitation, activate it when you have a moment. Then you can work through your preparation at your own pace.",
            },
          ],
    };
  if (!c.hasDiagnostic)
    return {
      path: c.hasLiveDraft ? "/dashboard" : "/diagnostic",
      cta: c.hasLiveDraft
        ? fr
          ? "Revoir mon brouillon"
          : "Open my saved assessment"
        : fr
          ? "Faire l’évaluation"
          : "Start my assessment",
      tips: fr
        ? [
            c.hasLiveDraft
              ? {
                  subject: "Votre évaluation est en cours",
                  body: "Vous avez un brouillon dans votre compte. Connectez-vous pour le retrouver. Les brouillons expirent sept jours après la dernière modification.",
                }
              : {
                  subject: "Par où commencer en français ?",
                  body: "L’évaluation vous aide à repérer vos points forts et à choisir la compétence à travailler en premier.",
                },
            {
              subject: "Des résultats qui vous guident",
              body: "Terminez l’évaluation pour découvrir votre priorité. Avec un accès actif, ouvrez ensuite le tableau de bord pour passer aux exercices.",
            },
            {
              subject: "Un premier pas, à votre rythme",
              body: "Commencez par vos objectifs. Une fois connecté, vous pouvez faire une pause et reprendre votre évaluation dans les sept jours suivant votre dernière modification.",
            },
          ]
        : [
            c.hasLiveDraft
              ? {
                  subject: "Pick up your assessment",
                  body: "You have a draft in your account. Sign in to review it. Drafts expire seven days after your last edit.",
                }
              : {
                  subject: "Where should you start with French?",
                  body: "The assessment helps you spot your strengths and choose which skill to work on first.",
                },
            {
              subject: "Turn your results into a plan",
              body: "Finish your assessment to see your priority skill. With active access, you can then open your dashboard and try a practice activity.",
            },
            {
              subject: "Take the first step at your own pace",
              body: "Start with your goals. When you’re signed in, you can take a break and return to your assessment within seven days of your last edit.",
            },
          ],
    };
  if (!c.hasAccess)
    return {
      path: "/dashboard",
      cta: fr ? "Revoir mes résultats" : "View my results",
      tips: fr
        ? [
            {
              subject: "Quelle compétence travailler en premier ?",
              body: "Retrouvez votre priorité sur la page de vos résultats. Elle vous donne un point de départ pour vos révisions.",
            },
            {
              subject: "Après vos résultats, le tableau de bord",
              body: "Votre page de résultats présente les formules qui donnent accès aux leçons, aux exercices et au suivi de vos progrès.",
            },
            {
              subject: "Reprenez à partir de vos résultats",
              body: "Votre évaluation est déjà terminée. Retrouvez vos points forts et choisissez un objectif pour cette semaine.",
            },
          ]
        : [
            {
              subject: "Which skill should you work on first?",
              body: "Your assessment results highlight a priority skill. Use it to choose one thing to work on this week.",
            },
            {
              subject: "What’s beyond your results?",
              body: "Your results page shows which plans give you dashboard access to lessons, practice and progress tracking.",
            },
            {
              subject: "Start again from your results",
              body: "You’ve already completed the assessment. Revisit your strengths and pick one small goal for the week.",
            },
          ],
    };
  if (!c.exam)
    return {
      path: "/dashboard",
      cta: fr ? "Choisir mon examen" : "Choose my exam",
      tips: fr
        ? [
            {
              subject: "TEF Canada ou TCF Canada ?",
              body: "Votre évaluation est terminée. Choisissez votre examen dans le tableau de bord pour voir votre programme du jour.",
            },
            {
              subject: "Découvrez les deux formats d’examen",
              body: "Le tableau de bord présente les formats du TEF Canada et du TCF Canada. Comparez-les avant de choisir.",
            },
            {
              subject: "Vous pouvez changer d’examen",
              body: "Choisissez un examen pour commencer. Vous pourrez changer de choix dans les paramètres et retrouver vos progrès pour chaque examen.",
            },
          ]
        : [
            {
              subject: "TEF Canada or TCF Canada?",
              body: "Your assessment is complete. Choose your exam on the dashboard to see your daily plan.",
            },
            {
              subject: "Explore the two exam formats",
              body: "Your dashboard describes the TEF Canada and TCF Canada formats. Compare them before you choose.",
            },
            {
              subject: "You can switch exams later",
              body: "Choose an exam to get started. You can switch in Settings and keep your progress for each exam.",
            },
          ],
    };
  return {
    path: "/dashboard",
    cta: fr ? "Ouvrir mon tableau de bord" : "Open my dashboard",
    tips: fr
      ? [
          c.hasStudied
            ? {
                subject: "Prêt à reprendre votre entraînement ?",
                body: "Retrouvez le programme du jour dans votre tableau de bord. Choisissez une seule activité pour reprendre le rythme.",
              }
            : {
                subject: "Votre évaluation est terminée. Et après ?",
                body: "Ouvrez votre tableau de bord et commencez par la première activité du jour. Vous y trouverez aussi vos leçons et vos progrès.",
              },
          {
            subject: "Essayez une autre façon de réviser",
            body: "Dans le menu du tableau de bord, choisissez Apprendre pour étudier une notion, puis Pratiquer pour la mettre en application.",
          },
          {
            subject: "Reprenez quand vous le souhaitez",
            body: "Une seule question de compréhension écrite ou orale suffit pour reprendre. Votre tableau de bord vous attend quand vous aurez un moment.",
          },
        ]
      : [
          c.hasStudied
            ? {
                subject: "Ready for another round of French practice?",
                body: "Open today’s plan on your dashboard. Pick just one activity to ease back into your routine.",
              }
            : {
                subject: "You’ve finished the assessment. What’s next?",
                body: "Open your dashboard and start the first activity in today’s plan. You’ll also find your lessons and progress there.",
              },
          {
            subject: "Try a different way to study",
            body: "From the dashboard menu, choose Learn to explore a topic, then Practice to put it to use.",
          },
          {
            subject: "Come back at your own pace",
            body: "Try just one reading or listening question to get started again. Your dashboard will be here whenever you have a moment.",
          },
        ],
  };
}

export function reminderCopy(
  c: ReminderContext,
  decision: ReminderDecision,
  beta: boolean,
) {
  const fr = c.locale === "fr";
  if (decision.kind === "exam_update")
    return {
      path: "/email-preferences",
      cta: fr ? "Mettre à jour ma date" : "Update my exam date",
      subject: fr
        ? "Votre date d’examen est-elle toujours à jour ?"
        : "Is your exam date still up to date?",
      body: fr
        ? "La date d’examen enregistrée dans votre compte est passée. Mettez-la à jour ou effacez-la. Vos rappels sont suspendus jusqu’à ce que cette date change."
        : "The exam date saved in your account has passed. Update or clear it when you’re ready. Your reminders are paused until that date changes.",
    };
  const { path, cta, tips } = nextStep(c, beta);
  if (decision.kind === "inactive") {
    const index = decision.day === 3 ? 0 : decision.day === 7 ? 1 : 2;
    return { path, cta, ...tips[index] };
  }
  const index = c.lastStudyTip === "0" ? 1 : c.lastStudyTip === "1" ? 2 : 0;
  const { sessions, target } = decision;
  const progress = fr
    ? `Cette semaine, vous avez terminé ${sessions} séance${sessions > 1 ? "s" : ""} sur les ${target} recommandées.`
    : `You’ve completed ${sessions} of the ${target} practice sessions recommended this week.`;
  // A weekly reminder may follow an inactivity message. Give learners who
  // can practise a separate set of exercises tied to their weekly goal.
  const advice =
    c.hasAccess && c.hasDiagnostic && c.exam
      ? (fr
          ? [
              {
                subject: "Une séance pour avancer cette semaine",
                body: "Ouvrez le programme du jour et faites une séance de compréhension. Choisissez une réponse à revoir avant de terminer.",
              },
              {
                subject: "Un exercice d’écoute pour cette semaine",
                body: "Dans Pratiquer, choisissez la compréhension orale. Après chaque extrait, repérez le détail qui justifie votre réponse.",
              },
              {
                subject: "Un défi de lecture pour cette semaine",
                body: "Dans Pratiquer, choisissez la compréhension écrite. Pour chaque question, retrouvez la phrase qui confirme votre choix.",
              },
            ]
          : [
              {
                subject: "One session toward this week’s goal",
                body: "Open today’s plan and do one practice session. Pick one answer to review before you finish.",
              },
              {
                subject: "A listening exercise for this week",
                body: "Choose Listening in Practice. After each clip, try to name the detail that supports your answer.",
              },
              {
                subject: "A reading challenge for this week",
                body: "Choose Reading in Practice. For each question, find the sentence that supports your choice.",
              },
            ])[index]
      : tips[index];
  let subject = advice.subject;
  if (decision.kind === "countdown") {
    const days = decision.daysLeft;
    subject = fr
      ? `Votre examen approche · ${days} jour${days === 1 ? "" : "s"}`
      : `Your exam is ${days} day${days === 1 ? "" : "s"} away`;
  }
  return {
    path,
    cta,
    subject,
    body: advice.body,
    progress,
    studyTip: String(index),
  };
}
