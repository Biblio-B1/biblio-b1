// Éléments de l'Entraînement : seuls CODEX C et le QCM Linux sont épinglés (badge « Épinglé »,
// tout en haut). Les autres révisions restent dans l'Entraînement, sans épinglage.
// Chaque élément appartient à une matière (reconnue par son nom).
import type { ScheduleEvent } from "@/lib/calendar-view";
import { todayKeyInParis } from "@/lib/calendar-view";
import { isAlgoC } from "@/lib/qcm/algo-c";
import { isSetVisible, QCM_SETS, qcmHref } from "@/lib/qcm/sets";
import { ALGO_C_DS } from "@/lib/revision/algo-c-ds";
import { exerciseCount, MATHS_DST } from "@/lib/revision/maths-dst";

export type TrainingPin = {
  id: string;
  title: string;
  description: string;
  href: string;
  /** Lien vers un autre site (nouvel onglet). */
  external?: boolean;
  icon: string;
  /** Libellé du bouton. */
  action: string;
  /** Montrée aussi dans la vue « Toutes matières ». */
  headline?: boolean;
  /** false : gardée dans l'Entraînement, mais sans épinglage. */
  pinned?: boolean;
  /** Réservée à un groupe d'anglais. */
  englishGroup?: string;
  /** Date du contrôle (AAAA-MM-JJ) : épinglée jusqu'à ce jour inclus, ensuite plus épinglée. */
  until?: string;
  matches: (s: { name: string; slug: string }) => boolean;
};

/** Algorithmique et programmation C (défini avec ses QCM). */
export { isAlgoC };

/** Les QCM de chaque matière : le premier QCM complet est l'épingle principale, puis les autres. */
const QCM_PINS: TrainingPin[] = QCM_SETS.filter((set) => set.pinned !== false).flatMap((set) =>
  set.quizzes.map(
    (z, i): TrainingPin => ({
      id: z.id,
      title: z.module === null ? `QCM ${z.title}` : `QCM ${z.title}`,
      description: z.module === null ? `${z.questions.length} questions, corrigées et expliquées` : `${z.questions.length} questions · ${z.description}`,
      href: qcmHref(z.id),
      icon: z.module === null ? "🎯" : "📝",
      action: z.module === null ? "S'entraîner" : "Faire le QCM",
      headline: i === 0 && z.module === null,
      englishGroup: set.englishGroup,
      until: set.until,
      matches: set.matches,
    }),
  ),
);

export const TRAINING_PINS: TrainingPin[] = [
  {
    id: "codex-c",
    title: "CODEX C : parcours d'entraînement",
    description: "Exercices de C guidés, à faire dans l'ordre (s-l-a-k-e-r.github.io)",
    href: "https://s-l-a-k-e-r.github.io/CODEX_C/#path",
    external: true,
    icon: "📌",
    action: "Ouvrir ↗",
    headline: true,
    matches: isAlgoC,
  },
  {
    id: ALGO_C_DS.id,
    title: ALGO_C_DS.title,
    description: `DS blanc + ${exerciseCount(ALGO_C_DS) - ALGO_C_DS.chapters[0].exercises.length} exercices de code corrigés : tableaux 1D / 2D, fonctions, pointeurs, rand, pseudo-code`,
    href: "/training/algo-c",
    icon: "💻",
    action: "S'entraîner",
    pinned: false,
    matches: ALGO_C_DS.matches,
  },
  {
    id: MATHS_DST.id,
    title: MATHS_DST.title,
    description: `DST blanc + ${exerciseCount(MATHS_DST) - MATHS_DST.chapters[0].exercises.length} exercices corrigés : Karnaugh, fonctions, logarithmes, avec cours rapide`,
    href: "/training/maths",
    icon: "🧮",
    action: "S'entraîner",
    pinned: false,
    matches: MATHS_DST.matches,
  },
  {
    id: "maths-site",
    title: "Pour le DST de maths",
    description: "Cours, DST blanc chronométré, exercices corrigés et formulaire (s'ouvre dans un nouvel onglet)",
    href: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dst-maths/index.html`,
    external: true,
    icon: "📘",
    action: "Ouvrir ↗",
    pinned: false,
    matches: MATHS_DST.matches,
  },
  ...QCM_PINS,
];

/** Épinglée ce jour-là : pas de date de contrôle, ou contrôle pas encore passé. */
export const isPinnedOn = (p: Pick<TrainingPin, "until">, today: string) => !p.until || today <= p.until;

/**
 * Épingles d'une matière, ou les épingles principales de toutes les matières. `events` : emploi du
 * temps de l'élève, pour ne montrer les épingles d'un groupe d'anglais qu'à ce groupe.
 */
export function pinsFor(
  subject: { name: string; slug: string } | undefined,
  events?: ScheduleEvent[] | null,
  today: string = todayKeyInParis(),
): TrainingPin[] {
  const pins = subject ? TRAINING_PINS.filter((p) => p.matches(subject)) : TRAINING_PINS.filter((p) => p.headline);
  return pins.filter((p) => p.pinned !== false && isSetVisible(p, events) && isPinnedOn(p, today));
}

/** Révisions gardées dans l'Entraînement sans épinglage (toutes matières, ou celles d'une matière). */
export function unpinnedTrainingFor(
  subject: { name: string; slug: string } | undefined,
  events?: ScheduleEvent[] | null,
): TrainingPin[] {
  return TRAINING_PINS.filter(
    (p) => p.pinned === false && (!subject || p.matches(subject)) && isSetVisible(p, events),
  );
}
