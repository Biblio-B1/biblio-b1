// QCM de révision de la matière « Infrastructures et Systèmes pour la Data » :
// un QCM par module (cours de D. Konaté, modules 1 à 8) et un QCM complet de préparation au DST.
import { DST } from "./infra-data-dst";
import { MODULE_1, MODULE_2, MODULE_3, MODULE_4 } from "./infra-data-modules-1-4";
import { MODULE_5, MODULE_6, MODULE_7, MODULE_8 } from "./infra-data-modules-5-8";
import type { QcmSet } from "./types";

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** La matière « Infrastructures et Systèmes pour la Data » (nom ou slug). */
export function isInfraDataSubject(s: { name: string; slug: string }): boolean {
  const n = fold(`${s.name} ${s.slug}`);
  return n.includes("infra") && n.includes("data");
}

export const INFRA_DATA_QCM: QcmSet = {
  id: "infra-data",
  subjectLabel: "Infrastructures et Systèmes pour la Data",
  matches: isInfraDataSubject,
  // Contrôles des 15 et 16 décembre 2026 passés : rangé dans la matière, plus épinglé.
  pinned: false,
  quizzes: [DST, MODULE_1, MODULE_2, MODULE_3, MODULE_4, MODULE_5, MODULE_6, MODULE_7, MODULE_8],
};
