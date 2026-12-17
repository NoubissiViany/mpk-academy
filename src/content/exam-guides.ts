export const reviewed = "2026-12-17";
export const examSources = {
  "tef-canada":
    "https://www.lefrancaisdesaffaires.fr/en/candidate/test-evaluation-francais/tef-canada/examination/",
  "tcf-canada": "https://www.france-education-international.fr/test/tcf-canada",
};
export type ExamGuide = keyof typeof examSources;
export function isExamGuide(value: string): value is ExamGuide {
  return value === "tef-canada" || value === "tcf-canada";
}
export const guides = {
  en: {
    updated: "Reviewed by MPK Academy",
    format: "What does the exam cover?",
    skills: ["Listening", "Reading", "Writing", "Speaking"],
    compare: "How do TEF Canada and TCF Canada differ?",
    difference:
      "Both exams assess four skills. TEF Canada has two writing tasks and two speaking tasks. TCF Canada has three of each. Try a timed sample of each format to see how you manage the changes of task.",
    nclc: "What does NCLC mean?",
    levels:
      "The Niveaux de compétence linguistique canadiens (NCLC) describe proficiency in French. Compare each official skill score with the corresponding column in the Government of Canada table. Averaging the four scores can hide a skill that needs attention.",
    table: "Government of Canada language test tables",
    practice: "Try an original MPK exercise",
    assessment: "Where should I start?",
    how: "Choose your exam and target, answer the French questions, then submit a short writing sample. The free assessment uses your answers to estimate your level and suggest a starting point. Only an official test can establish your exam scores.",
    source: "Official exam format",
    "tef-canada": {
      title: "TEF Canada preparation guide",
      description:
        "Learn how the TEF Canada sections are timed, practise asking questions and compare the speaking and writing tasks with TCF Canada.",
      intro:
        "TEF Canada is a French proficiency test. In the four-skill format, you read and listen for specific information, write two texts and take part in two spoken exchanges.",
      sections: [
        "40 questions · 40 min",
        "40 questions · 60 min",
        "2 tasks · 60 min",
        "2 tasks · 15 min",
      ],
      prompt:
        "Vous lisez une annonce pour un atelier de photographie le samedi. Téléphonez au centre et renseignez-vous sur les horaires, le tarif et le matériel fourni.",
      tip: "Record three questions. Listen back once. Did you ask for a precise detail each time? Try a follow-up if the centre says that equipment is limited.",
    },
    "tcf-canada": {
      title: "TCF Canada preparation guide",
      description:
        "Review TCF Canada timings for all four skills, practise a short written message and compare the task format with TEF Canada.",
      intro:
        "TCF Canada measures French proficiency across four sections. You answer multiple-choice questions in listening and reading, complete three writing tasks and speak with an examiner.",
      sections: [
        "39 questions · 35 min",
        "39 questions · 60 min",
        "3 tasks · 60 min",
        "3 tasks · 12 min",
      ],
      prompt:
        "Votre voisin souhaite se déplacer à vélo en ville. Écrivez-lui un message pour lui proposer un itinéraire et expliquez pourquoi vous le conseillez.",
      tip: "Write 60 to 120 words. Underline the directions and the reason for your suggestion. Can your neighbour follow the route using only your message?",
    },
  },
  fr: {
    updated: "Vérifié par MPK Academy",
    format: "Quelles sont les épreuves ?",
    skills: [
      "Compréhension orale",
      "Compréhension écrite",
      "Expression écrite",
      "Expression orale",
    ],
    compare: "Quelle est la différence entre le TEF Canada et le TCF Canada ?",
    difference:
      "Les deux examens évaluent quatre compétences. Le TEF Canada propose deux tâches à l’écrit et deux à l’oral. Le TCF Canada en propose trois dans chaque épreuve d’expression. Essayez les deux formats avec un chronomètre pour voir comment vous gérez les changements de tâche.",
    nclc: "Que signifient les NCLC ?",
    levels:
      "Les Niveaux de compétence linguistique canadiens (NCLC) décrivent la maîtrise du français. Comparez chaque résultat officiel à la colonne correspondante du tableau du gouvernement du Canada. Une moyenne générale peut masquer une compétence à travailler.",
    table: "Tableaux des résultats linguistiques du gouvernement du Canada",
    practice: "Essayez un exercice original de MPK",
    assessment: "Par où commencer ?",
    how: "Choisissez votre examen et votre objectif, répondez aux questions en français puis rédigez un court texte. L’évaluation gratuite estime votre niveau et vous propose un point de départ. Seul un examen officiel permet d’obtenir un résultat certifié.",
    source: "Format officiel de l’examen",
    "tef-canada": {
      title: "Guide de préparation au TEF Canada",
      description:
        "Découvrez la durée des épreuves du TEF Canada, entraînez-vous à poser des questions et comparez les tâches d’expression avec celles du TCF Canada.",
      intro:
        "Le TEF Canada évalue votre maîtrise du français. Dans le format à quatre épreuves, vous repérez des informations à l’écrit et à l’oral, rédigez deux textes et participez à deux échanges oraux.",
      sections: [
        "40 questions · 40 min",
        "40 questions · 60 min",
        "2 tâches · 60 min",
        "2 tâches · 15 min",
      ],
      tip: "Enregistrez trois questions puis écoutez-vous. Chaque question demande-t-elle une précision ? Relancez la conversation si le centre vous dit que le matériel est limité.",
    },
    "tcf-canada": {
      title: "Guide de préparation au TCF Canada",
      description:
        "Consultez la durée des quatre épreuves du TCF Canada, rédigez un court message et comparez le format des tâches avec celui du TEF Canada.",
      intro:
        "Le TCF Canada mesure votre niveau de français dans quatre épreuves. Vous répondez à des questions à choix multiple en compréhension orale et écrite, réalisez trois tâches écrites et échangez avec un examinateur.",
      sections: [
        "39 questions · 35 min",
        "39 questions · 60 min",
        "3 tâches · 60 min",
        "3 tâches · 12 min",
      ],
      tip: "Rédigez de 60 à 120 mots. Soulignez les indications et la raison de votre conseil. Votre voisin peut-il suivre le trajet à partir de votre seul message ?",
    },
  },
};
