// QCM de révision de la matière « Infrastructures et Systèmes pour la Data » :
// un QCM par module (cours de D. Konaté, modules 1 à 8) et un QCM complet de préparation au DST.
import { DST } from "./infra-data-dst";
import { MODULE_1, MODULE_2, MODULE_3, MODULE_4 } from "./infra-data-modules-1-4";
import { MODULE_5, MODULE_6, MODULE_7, MODULE_8 } from "./infra-data-modules-5-8";
import type { Qcm, QcmSet } from "./types";

export const INFRA_DATA_QCM: QcmSet = {
  subjectLabel: "Infrastructures et Systèmes pour la Data",
  quizzes: [DST, MODULE_1, MODULE_2, MODULE_3, MODULE_4, MODULE_5, MODULE_6, MODULE_7, MODULE_8],
};

export function findQuiz(id: string | null | undefined): Qcm | undefined {
  return INFRA_DATA_QCM.quizzes.find((z) => z.id === id);
}

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** La matière « Infrastructures et Systèmes pour la Data » (nom ou slug). */
export function isInfraDataSubject(s: { name: string; slug: string }): boolean {
  const n = fold(`${s.name} ${s.slug}`);
  return n.includes("infra") && n.includes("data");
}

/** Adresse de l'espace QCM (et d'un QCM précis). */
export const qcmHref = (id?: string) => (id ? `/training/qcm?id=${encodeURIComponent(id)}` : "/training/qcm");
