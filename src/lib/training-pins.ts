// Éléments épinglés de l'Entraînement : affichés tout en haut, avec un badge « Épinglé ».
// Chaque épingle appartient à une matière (reconnue par son nom) ; dans « Toutes matières »,
// seules les épingles principales (headline) apparaissent, pour ne pas encombrer la page.
import { INFRA_DATA_QCM, isInfraDataSubject, qcmHref } from "@/lib/qcm/infra-data";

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
  matches: (s: { name: string; slug: string }) => boolean;
};

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Algorithmique et programmation C. */
export function isAlgoC(s: { name: string; slug: string }): boolean {
  const n = fold(`${s.name} ${s.slug}`);
  return n.includes("algo") && /(^|[^a-z])c([^a-z+#]|$)/.test(n);
}

const [DST, ...MODULES] = INFRA_DATA_QCM.quizzes;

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
    id: DST.id,
    title: `QCM ${DST.title}`,
    description: `${DST.questions.length} questions sur les 8 modules, corrigées et expliquées`,
    href: qcmHref(DST.id),
    icon: "🎯",
    action: "S'entraîner",
    headline: true,
    matches: isInfraDataSubject,
  },
  ...MODULES.map(
    (z): TrainingPin => ({
      id: z.id,
      title: `QCM ${z.title}`,
      description: `${z.questions.length} questions · ${z.description}`,
      href: qcmHref(z.id),
      icon: "📝",
      action: "Faire le QCM",
      matches: isInfraDataSubject,
    }),
  ),
];

/** Épingles d'une matière, ou les épingles principales de toutes les matières. */
export function pinsFor(subject: { name: string; slug: string } | undefined): TrainingPin[] {
  return subject ? TRAINING_PINS.filter((p) => p.matches(subject)) : TRAINING_PINS.filter((p) => p.headline);
}
