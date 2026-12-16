// Tous les QCM de révision du site, rangés par matière (« sets »), et qui peut les voir.
import type { ScheduleEvent } from "@/lib/calendar-view";
import { inMyEnglishGroup, myEnglishGroups } from "@/lib/english-groups";
import { isEnglishSubject } from "@/lib/homework-rules";
import { ENGLISH_ADV2_QCM1 } from "./english-adv2";
import { ENGLISH_ADV2_QCM2, ENGLISH_ADV2_QCM3 } from "./english-adv2-more";
import { INFRA_DATA_QCM } from "./infra-data";
import { LINUX_QCM } from "./linux-ia";
import { ALGO_C_QCM } from "./algo-c";
import { TECHAWAY_QCM } from "./techaway";
import type { Qcm, QcmSet } from "./types";

/** Anglais, groupe avancé 2 : 3 QCM de 25 questions sur les documents du cours (contrôle de 22 questions). */
export const ENGLISH_ADV2_QCM: QcmSet = {
  id: "anglais-avance-gr2",
  subjectLabel: "Anglais professionnel & technique avancé · groupe avancé 2",
  matches: isEnglishSubject,
  englishGroup: "Anglais avancé Gr2",
  // QCM de 22 questions le 15 décembre 2026.
  until: "2026-12-15",
  quizzes: [ENGLISH_ADV2_QCM1, ENGLISH_ADV2_QCM2, ENGLISH_ADV2_QCM3],
};

export const QCM_SETS: QcmSet[] = [INFRA_DATA_QCM, ENGLISH_ADV2_QCM, LINUX_QCM, TECHAWAY_QCM, ALGO_C_QCM];

/** QCM non épinglés d'une matière, à afficher dans l'entraînement de cette matière. */
export function unpinnedQcmSetsForSubject(
  subject: { name: string; slug: string } | undefined,
  events?: ScheduleEvent[] | null,
): QcmSet[] {
  if (!subject) return [];
  return QCM_SETS.filter((set) => set.pinned === false && set.matches(subject) && isSetVisible(set, events));
}

export function findSet(id: string | null | undefined): QcmSet | undefined {
  return QCM_SETS.find((s) => s.id === id);
}

export function findQuiz(id: string | null | undefined): Qcm | undefined {
  for (const s of QCM_SETS) {
    const z = s.quizzes.find((x) => x.id === id);
    if (z) return z;
  }
  return undefined;
}

export function setOfQuiz(id: string): QcmSet | undefined {
  return QCM_SETS.find((s) => s.quizzes.some((z) => z.id === id));
}

/**
 * Un set réservé à un groupe d'anglais n'est montré qu'à ce groupe. Groupe inconnu (pas d'emploi du
 * temps lié ou pas de cours d'anglais) : on le montre, comme pour les devoirs et contrôles.
 */
export function isSetVisible(set: Pick<QcmSet, "englishGroup">, events: ScheduleEvent[] | null | undefined): boolean {
  if (!set.englishGroup) return true;
  const mine = events ? myEnglishGroups(events) : [];
  return mine.length === 0 || inMyEnglishGroup(set.englishGroup, mine);
}

/** Adresse d'un QCM précis, ou de l'espace QCM (d'une matière, ou de toutes). */
export const qcmHref = (id?: string) => (id ? `/training/qcm?id=${encodeURIComponent(id)}` : "/training/qcm");
export const qcmSetHref = (setId: string) => `/training/qcm?set=${encodeURIComponent(setId)}`;
