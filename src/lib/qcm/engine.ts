// Logique des QCM, sans interface : préparation d'une session (questions et propositions mélangées),
// correction, score, et meilleur score gardé dans le navigateur.
import type { Qcm, QcmQuestion } from "./types";

/** Question prête à afficher : propositions éventuellement mélangées, bonnes réponses ré-indexées. */
export type SessionQuestion = QcmQuestion & { multiple: boolean };

export const isMultiple = (q: Pick<QcmQuestion, "answers">) => q.answers.length > 1;

/** Mélange de Fisher-Yates ; `rng` renvoie un nombre dans [0, 1[. */
export function shuffled<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Mélange les propositions d'une question en gardant les bonnes réponses. */
export function shuffleChoices(q: QcmQuestion, rng: () => number = Math.random): QcmQuestion {
  const order = shuffled([0, 1, 2, 3], rng);
  return {
    ...q,
    choices: order.map((i) => q.choices[i]) as QcmQuestion["choices"],
    answers: q.answers.map((a) => order.indexOf(a)).sort((x, y) => x - y),
  };
}

export function prepareSession(
  quiz: Pick<Qcm, "questions">,
  opts: { shuffleQuestions?: boolean; shuffleChoices?: boolean; onlyIds?: string[]; rng?: () => number } = {},
): SessionQuestion[] {
  const rng = opts.rng ?? Math.random;
  let qs = opts.onlyIds ? quiz.questions.filter((q) => opts.onlyIds!.includes(q.id)) : [...quiz.questions];
  if (opts.shuffleQuestions) qs = shuffled(qs, rng);
  return qs.map((q) => {
    const s = opts.shuffleChoices ? shuffleChoices(q, rng) : q;
    return { ...s, multiple: isMultiple(s) };
  });
}

/** Juste seulement si l'on a coché exactement toutes les bonnes réponses. */
export function isCorrect(q: Pick<QcmQuestion, "answers">, selected: readonly number[]): boolean {
  if (selected.length !== q.answers.length) return false;
  return q.answers.every((a) => selected.includes(a));
}

export type QcmResult = { correct: number; total: number; percent: number; wrongIds: string[] };

export function scoreSession(questions: SessionQuestion[], picks: Record<string, number[]>): QcmResult {
  const wrongIds = questions.filter((q) => !isCorrect(q, picks[q.id] ?? [])).map((q) => q.id);
  const total = questions.length;
  const correct = total - wrongIds.length;
  return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0, wrongIds };
}

/** Note sur 20, arrondie au demi-point. */
export const onTwenty = (r: Pick<QcmResult, "correct" | "total">) => (r.total ? Math.round((r.correct / r.total) * 40) / 2 : 0);

/** Appréciation courte selon le pourcentage. */
export function verdict(percent: number): string {
  if (percent >= 90) return "Excellent, c'est maîtrisé.";
  if (percent >= 70) return "Bien : revoyez les quelques erreurs.";
  if (percent >= 50) return "Moyen : relisez le cours puis refaites vos erreurs.";
  return "À retravailler : reprenez le module avant de recommencer.";
}

// ---------------------------------------------------------------------------------------------
// Meilleur score (navigateur de l'élève ; absent en navigation privée, sans gêner le QCM).
// ---------------------------------------------------------------------------------------------
export type BestScore = { percent: number; correct: number; total: number; at: string };
const key = (quizId: string) => `bb1-qcm-best:${quizId}`;

export function readBest(quizId: string): BestScore | null {
  try {
    const raw = window.localStorage.getItem(key(quizId));
    return raw ? (JSON.parse(raw) as BestScore) : null;
  } catch {
    return null;
  }
}

/** Enregistre le score s'il bat le précédent (une session complète seulement). Renvoie le meilleur. */
export function saveBest(quizId: string, r: QcmResult): BestScore | null {
  const prev = readBest(quizId);
  if (prev && prev.percent >= r.percent) return prev;
  const best: BestScore = { percent: r.percent, correct: r.correct, total: r.total, at: new Date().toISOString() };
  try {
    window.localStorage.setItem(key(quizId), JSON.stringify(best));
  } catch {
    // stockage indisponible : le score reste affiché sans être gardé
  }
  return best;
}
