// Éléments épinglés de l'Entraînement : affichés tout en haut, avec un badge « Épinglé ».
// Chaque épingle appartient à une matière (reconnue par son nom) ; dans « Toutes matières »,
// seules les épingles principales (headline) apparaissent, pour ne pas encombrer la page.
// Une épingle réservée à un groupe d'anglais n'est montrée qu'à ce groupe.
import type { ScheduleEvent } from "@/lib/calendar-view";
import { isSetVisible, QCM_SETS, qcmHref } from "@/lib/qcm/sets";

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
  /** Réservée à un groupe d'anglais. */
  englishGroup?: string;
  matches: (s: { name: string; slug: string }) => boolean;
};

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Algorithmique et programmation C. */
export function isAlgoC(s: { name: string; slug: string }): boolean {
  const n = fold(`${s.name} ${s.slug}`);
  return n.includes("algo") && /(^|[^a-z])c([^a-z+#]|$)/.test(n);
}

/** Les QCM de chaque matière : le QCM complet d'abord (principal), puis ceux des modules. */
const QCM_PINS: TrainingPin[] = QCM_SETS.flatMap((set) =>
  set.quizzes.map(
    (z): TrainingPin => ({
      id: z.id,
      title: z.module === null ? `QCM ${z.title}` : `QCM ${z.title}`,
      description: z.module === null ? `${z.questions.length} questions, corrigées et expliquées` : `${z.questions.length} questions · ${z.description}`,
      href: qcmHref(z.id),
      icon: z.module === null ? "🎯" : "📝",
      action: z.module === null ? "S'entraîner" : "Faire le QCM",
      headline: z.module === null,
      englishGroup: set.englishGroup,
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
  ...QCM_PINS,
];

/**
 * Épingles d'une matière, ou les épingles principales de toutes les matières. `events` : emploi du
 * temps de l'élève, pour ne montrer les épingles d'un groupe d'anglais qu'à ce groupe.
 */
export function pinsFor(subject: { name: string; slug: string } | undefined, events?: ScheduleEvent[] | null): TrainingPin[] {
  const pins = subject ? TRAINING_PINS.filter((p) => p.matches(subject)) : TRAINING_PINS.filter((p) => p.headline);
  return pins.filter((p) => isSetVisible(p, events));
}
