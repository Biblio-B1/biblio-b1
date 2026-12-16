// QCM de révision : une question a 4 propositions et une ou plusieurs bonnes réponses.

export type QcmQuestion = {
  /** Identifiant stable dans son QCM (sert à la revue des erreurs). */
  id: string;
  q: string;
  /** Code ou schéma affiché sous l'énoncé, en police à chasse fixe. */
  code?: string;
  choices: [string, string, string, string];
  /** Index (0 à 3) des bonnes réponses. Plus d'une : question à réponses multiples. */
  answers: number[];
  /** Explication de la correction, appuyée sur le cours. */
  explanation: string;
  /** Module du cours d'où vient la notion (QCM DST transversal). */
  module?: number;
  /** Document ou thème d'origine (QCM sans modules numérotés). */
  topic?: string;
};

export type Qcm = {
  id: string;
  title: string;
  /** Libellé court (cartes, épinglage). */
  short: string;
  /** Numéro du module, null pour le QCM complet (préparation DST). */
  module: number | null;
  description: string;
  questions: QcmQuestion[];
};

export type QcmSet = {
  /** Identifiant (adresse ?set=…). */
  id: string;
  /** Matière concernée, telle qu'affichée. */
  subjectLabel: string;
  /** Reconnaît la matière du site (nom ou slug). */
  matches: (s: { name: string; slug: string }) => boolean;
  /** Réservé à un groupe d'anglais (lu dans l'emploi du temps de l'élève). */
  englishGroup?: string;
  /** Date du contrôle (AAAA-MM-JJ) : épinglé jusqu'à ce jour inclus, puis toujours disponible. */
  until?: string;
  /** false : rangé dans sa matière, sans épinglage ni raccourci sur l'accueil. */
  pinned?: boolean;
  /** Nom des QCM numérotés (« Module » par défaut, « Partie » pour un QCM par document). */
  partLabel?: string;
  /** Bouton du QCM complet quand il y a des QCM numérotés (« S'entraîner au DST » par défaut). */
  completeAction?: string;
  quizzes: Qcm[];
};
