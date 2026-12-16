import { describe, expect, it, vi } from "vitest";

// Épinglage daté : les tests se placent le 9 décembre 2026, avant les contrôles.
vi.useFakeTimers({ toFake: ["Date"] });
vi.setSystemTime(new Date("2026-12-09T10:00:00Z"));
import { isCorrect, onTwenty, prepareSession, scoreSession, shuffleChoices } from "@/lib/qcm/engine";
import { INFRA_DATA_QCM, isInfraDataSubject } from "@/lib/qcm/infra-data";
import { ENGLISH_ADV2_QCM, findQuiz, findSet, isSetVisible, QCM_SETS, qcmHref, qcmSetHref, setOfQuiz, unpinnedQcmSetsForSubject } from "@/lib/qcm/sets";
import type { ScheduleEvent } from "@/lib/calendar-view";

/** Générateur pseudo-aléatoire reproductible (tests). */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

describe("QCM Infrastructures et Systèmes pour la Data : contenu", () => {
  const quizzes = INFRA_DATA_QCM.quizzes;

  it("un QCM par module (1 à 8) et un QCM DST en premier", () => {
    expect(quizzes[0].module).toBeNull();
    expect(quizzes.slice(1).map((z) => z.module)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(new Set(quizzes.map((z) => z.id)).size).toBe(quizzes.length);
  });

  it("10 à 15 questions par module, 25 à 35 pour le DST", () => {
    for (const z of quizzes) {
      const n = z.questions.length;
      if (z.module === null) expect(n, z.id).toBeGreaterThanOrEqual(25), expect(n, z.id).toBeLessThanOrEqual(35);
      else expect(n, z.id).toBeGreaterThanOrEqual(10), expect(n, z.id).toBeLessThanOrEqual(15);
    }
  });

  it("chaque question : 4 propositions distinctes, bonnes réponses valides, explication", () => {
    // Un grand QCM de révision peut reprendre les questions de ses QCM par document (même objet).
    const ids = new Map<string, object>();
    for (const z of QCM_SETS.flatMap((x) => x.quizzes)) {
      for (const qu of z.questions) {
        const where = `${z.id}/${qu.id}`;
        if (ids.get(qu.id) === qu) continue;
        expect(ids.has(qu.id), `${where} en double`).toBe(false);
        ids.set(qu.id, qu);
        expect(qu.q.trim().length, where).toBeGreaterThan(10);
        expect(qu.choices, where).toHaveLength(4);
        expect(new Set(qu.choices.map((c) => c.trim().toLowerCase())).size, `${where} propositions en double`).toBe(4);
        expect(qu.answers.length, where).toBeGreaterThanOrEqual(1);
        expect(qu.answers.length, where).toBeLessThanOrEqual(3);
        expect(new Set(qu.answers).size, where).toBe(qu.answers.length);
        for (const a of qu.answers) expect([0, 1, 2, 3], where).toContain(a);
        expect(qu.explanation.trim().length, where).toBeGreaterThan(20);
        // Une question à plusieurs réponses le dit dans son énoncé.
        if (qu.answers.length > 1) expect(qu.q, where).toMatch(/plusieurs réponses|affirmations sont vraies|statements .* are true/);
      }
    }
  });

  it("le DST couvre les 8 modules", () => {
    const dst = quizzes.find((z) => z.module === null)!;
    expect(new Set(dst.questions.map((qu) => qu.module))).toEqual(new Set([1, 2, 3, 4, 5, 6, 7, 8]));
  });

  it("matière reconnue par son nom, liens vers les QCM", () => {
    expect(isInfraDataSubject({ name: "Infrastructures et Systèmes pour la Data", slug: "infra" })).toBe(true);
    expect(isInfraDataSubject({ name: "Techaway dataanalysis", slug: "techaway" })).toBe(false);
    expect(qcmHref("infra-m3")).toBe("/training/qcm?id=infra-m3");
    expect(findQuiz("infra-dst")?.questions.length).toBe(30);
    expect(findQuiz("nope")).toBeUndefined();
  });
});

describe("QCM : moteur", () => {
  const question = { id: "x", q: "Q ?", choices: ["a", "b", "c", "d"] as [string, string, string, string], answers: [0, 2], explanation: "…" };

  it("juste seulement si toutes les bonnes réponses, et elles seules, sont cochées", () => {
    expect(isCorrect(question, [2, 0])).toBe(true);
    expect(isCorrect(question, [0])).toBe(false);
    expect(isCorrect(question, [0, 1, 2])).toBe(false);
    expect(isCorrect({ answers: [3] }, [3])).toBe(true);
    expect(isCorrect({ answers: [3] }, [])).toBe(false);
  });

  it("mélanger les propositions garde les bonnes réponses", () => {
    const rng = seeded(7);
    for (let i = 0; i < 20; i++) {
      const s = shuffleChoices(question, rng);
      expect(s.answers.map((a) => s.choices[a]).sort()).toEqual(["a", "c"]);
      expect([...s.choices].sort()).toEqual(["a", "b", "c", "d"]);
    }
  });

  it("session : mélange, refaire ses erreurs, score et note sur 20", () => {
    const quiz = findQuiz("infra-m1")!;
    const all = prepareSession(quiz, { shuffleQuestions: true, shuffleChoices: true, rng: seeded(3) });
    expect(all).toHaveLength(quiz.questions.length);
    expect(new Set(all.map((x) => x.id))).toEqual(new Set(quiz.questions.map((x) => x.id)));
    expect(all.find((x) => x.id === "m1-4")!.multiple).toBe(true);

    const picks: Record<string, number[]> = {};
    for (const s of all) picks[s.id] = s.answers;
    picks[all[0].id] = [];
    const r = scoreSession(all, picks);
    expect(r).toMatchObject({ correct: all.length - 1, total: all.length, wrongIds: [all[0].id] });
    expect(onTwenty({ correct: 7, total: 14 })).toBe(10);
    expect(onTwenty({ correct: 13, total: 14 })).toBe(18.5);

    const retry = prepareSession(quiz, { onlyIds: r.wrongIds });
    expect(retry.map((x) => x.id)).toEqual([all[0].id]);
  });
});

describe("épinglés de l'Entraînement", async () => {
  const { pinsFor, TRAINING_PINS } = await import("@/lib/training-pins");
  it("les QCM sont épinglés dans leur matière ; Infra-Data est rangé dans sa matière sans épinglage", () => {
    const infraSubject = { name: "Infrastructures et Systèmes pour la Data", slug: "infra" };
    expect(pinsFor(infraSubject)).toEqual([]);
    expect(unpinnedQcmSetsForSubject(infraSubject)).toEqual([INFRA_DATA_QCM]);
    expect(unpinnedQcmSetsForSubject({ name: "Mathématiques", slug: "maths" })).toEqual([]);
    expect(pinsFor({ name: "Algorithmique et programmation C", slug: "algo-c" }).map((p) => p.id)).toEqual(["codex-c", "algo-c-ds", "c-revision", "c-variables", "c-conditions", "c-boucles", "c-tableaux-1d", "c-tableaux-2d", "c-fonctions", "c-pointeurs", "c-aleatoire", "c-organigrammes"]);
    expect(pinsFor({ name: "Mathématiques", slug: "maths" }).map((p) => p.id)).toEqual(["maths-dst", "maths-site"]);
    expect(pinsFor({ name: "Linux & environnement IA", slug: "linux" }, null, "2026-12-10").map((p) => p.id)).toEqual([
      "linux-revision",
      "linux-commandes",
      "linux-git",
      "linux-serveur",
      "linux-docker",
    ]);
  });
  it("vue « Toutes matières » : seulement les épingles principales", () => {
    // Groupe d'anglais inconnu (pas d'emploi du temps) : le QCM du groupe avancé 2 reste visible.
    expect(pinsFor(undefined, null, "2026-12-14").map((p) => p.id)).toEqual([
      "codex-c",
      "algo-c-ds",
      "maths-dst",
      "maths-site",
      "en-adv2-controle",
      "linux-revision",
      "techaway-revision",
      "c-revision",
    ]);
    expect(new Set(TRAINING_PINS.map((p) => p.id)).size).toBe(TRAINING_PINS.length);
  });
});

describe("QCM d'anglais, groupe avancé 2", () => {
  const events = (td: string): ScheduleEvent[] => [
    {
      uid: "a",
      title: "Anglais professionnel & technique avancé",
      start: "2026-12-01T08:00:00Z",
      end: "2026-12-01T10:00:00Z",
      allDay: false,
      description: `Matière : Anglais professionnel & technique avancé\nTD : ${td}`,
    },
  ];

  it("3 QCM complets de 25 questions, chacun couvrant les 4 documents, sans question en double", () => {
    expect(ENGLISH_ADV2_QCM.quizzes.map((z) => z.id)).toEqual(["en-adv2-controle", "en-adv2-qcm2", "en-adv2-qcm3"]);
    const texts = new Set<string>();
    for (const z of ENGLISH_ADV2_QCM.quizzes) {
      expect(z.module).toBeNull();
      expect(z.questions, z.id).toHaveLength(25);
      expect(new Set(z.questions.map((x) => x.topic)).size, z.id).toBe(4);
      for (const x of z.questions) {
        expect(texts.has(x.q), x.q).toBe(false);
        texts.add(x.q);
      }
      expect(setOfQuiz(z.id)?.id).toBe("anglais-avance-gr2");
    }
    expect(findSet("anglais-avance-gr2")).toBe(ENGLISH_ADV2_QCM);
    expect(qcmSetHref("infra-data")).toBe("/training/qcm?set=infra-data");
  });

  it("visible seulement pour le groupe avancé 2 (ou si le groupe est inconnu)", () => {
    expect(isSetVisible(ENGLISH_ADV2_QCM, events("B1 Anglais avancé Gr2, B1Anglais avancé Gr2"))).toBe(true);
    expect(isSetVisible(ENGLISH_ADV2_QCM, events("B1 Anglais intermédiaire Gr1"))).toBe(false);
    expect(isSetVisible(ENGLISH_ADV2_QCM, null)).toBe(true);
    expect(isSetVisible(INFRA_DATA_QCM, events("B1 Anglais intermédiaire Gr1"))).toBe(true);
  });

  it("épinglé dans la matière d'anglais, seulement pour ce groupe", async () => {
    const { pinsFor } = await import("@/lib/training-pins");
    const english = { name: "Anglais professionnel & technique avancé", slug: "anglais-professionnel-technique-avance" };
    expect(pinsFor(english, events("B1 Anglais avancé Gr2")).map((p) => p.id)).toEqual(["en-adv2-controle", "en-adv2-qcm2", "en-adv2-qcm3"]);
    expect(pinsFor(english, events("B1 Anglais débutant"))).toEqual([]);
    expect(pinsFor(undefined, events("B1 Anglais avancé Gr2")).map((p) => p.id)).toEqual(["codex-c", "algo-c-ds", "maths-dst", "maths-site", "en-adv2-controle", "linux-revision", "techaway-revision", "c-revision"]);
    expect(pinsFor(undefined, events("B1 Anglais débutant")).map((p) => p.id)).toEqual(["codex-c", "algo-c-ds", "maths-dst", "maths-site", "linux-revision", "techaway-revision", "c-revision"]);
  });
});

describe("entraînement de maths et fin d'épinglage", async () => {
  const { MATHS_DST, exerciseCount, isMathsSubject } = await import("@/lib/revision/maths-dst");
  const { pinsFor } = await import("@/lib/training-pins");
  const maths = { name: "Mathématiques pour Info", slug: "mathematiques-pour-info" };

  it("exercices complets : énoncé, correction, identifiants uniques, plusieurs de type DST", () => {
    expect(isMathsSubject(maths)).toBe(true);
    expect(MATHS_DST.examDate).toBe("2026-12-17");
    expect(exerciseCount(MATHS_DST)).toBeGreaterThanOrEqual(30);
    const ids = new Set<string>();
    for (const c of MATHS_DST.chapters) {
      expect(c.exercises.length, c.id).toBeGreaterThan(0);
      for (const ex of c.exercises) {
        const id = c.id + "-" + ex.id;
        expect(ids.has(id), id).toBe(false);
        ids.add(id);
        expect(ex.statement.length, id).toBeGreaterThan(15);
        expect(ex.solution.length, id).toBeGreaterThan(0);
      }
    }
    // DST blanc en tête : 5 exercices (Karnaugh en problème, fonctions, logarithmes).
    const blanc = MATHS_DST.chapters[0];
    expect(blanc.id).toBe("dst-blanc");
    expect(blanc.exercises).toHaveLength(5);
    expect(blanc.exercises.every((e) => e.dst)).toBe(true);
    expect(blanc.exercises.map((e) => e.lesson)).toEqual(["karnaugh", "fonction", "derivees", "logprops", "logeq"]);
    // Plus rien du DS IA hors Karnaugh (numération, calcul binaire, logique, algèbre de Boole).
    for (const gone of ["numeration", "binaire", "logique", "boole", "rappels"]) expect(MATHS_DST.chapters.some((c) => c.id === gone), gone).toBe(false);
  });

  it("chaque exercice a un cours rapide ; les cours du fichier de fonctions renvoient au document de Biblio", async () => {
    const { lessonFor } = await import("@/lib/revision/maths-dst");
    for (const c of MATHS_DST.chapters) {
      for (const ex of c.exercises) {
        const lesson = lessonFor(MATHS_DST, c, ex);
        expect(lesson, c.id + "-" + ex.id).toBeDefined();
        expect(lesson!.points.length).toBeGreaterThan(2);
      }
    }
    for (const id of ["fonction", "parite", "derivees", "limites", "reciproque", "puissances"]) {
      expect(MATHS_DST.lessons[id].doc?.id, id).toBe("a8b0c493-62be-437e-a8b5-9cc05bced935");
    }
    expect(MATHS_DST.lessons.logprops.points.join(" ")).toContain("log(a × b) = log(a) + log(b)");
  });

  it("épinglé jusqu'au jour du contrôle inclus, plus du tout après (mais la page reste)", () => {
    expect(pinsFor(maths, null, "2026-12-17").map((p) => p.id)).toEqual(["maths-dst", "maths-site"]);
    expect(pinsFor(maths, null, "2026-12-18")).toEqual([]);
    const infra = { name: "Infrastructures et Systèmes pour la Data", slug: "infra" };
    expect(pinsFor(infra, null, "2026-12-16")).toEqual([]);
    expect(pinsFor(infra, null, "2026-12-17")).toEqual([]);
    const english = { name: "Anglais professionnel & technique avancé", slug: "anglais" };
    expect(pinsFor(english, null, "2026-12-15").map((p) => p.id)).toEqual(["en-adv2-controle", "en-adv2-qcm2", "en-adv2-qcm3"]);
    expect(pinsFor(english, null, "2026-12-16")).toEqual([]);
    expect(pinsFor(undefined, null, "2026-12-20").map((p) => p.id)).toEqual(["codex-c", "algo-c-ds", "techaway-revision", "c-revision"]);
  });
});

describe("QCM de révision Linux & environnement IA", async () => {
  const { LINUX_QCM, LINUX_COMPLET, isLinuxSubject } = await import("@/lib/qcm/linux-ia");
  it("un grand QCM avec toutes les questions des 4 documents, puis un QCM par document", () => {
    expect(isLinuxSubject({ name: "Linux & environnement IA", slug: "linux-environnement-ia" })).toBe(true);
    expect(isLinuxSubject({ name: "Infrastructures et Systèmes pour la Data", slug: "infra" })).toBe(false);
    expect(LINUX_QCM.until).toBe("2026-12-18");
    const [complet, ...parts] = LINUX_QCM.quizzes;
    expect(complet).toBe(LINUX_COMPLET);
    expect(parts.map((z) => z.module)).toEqual([1, 2, 3, 4]);
    expect(complet.questions.map((x) => x.id)).toEqual(parts.flatMap((z) => z.questions.map((x) => x.id)));
    expect(complet.questions.length).toBeGreaterThanOrEqual(80);
    expect(new Set(complet.questions.map((x) => x.id)).size).toBe(complet.questions.length);
    expect(new Set(complet.questions.map((x) => x.topic)).size).toBe(4);
    for (const z of parts) expect(z.questions.length, z.id).toBeGreaterThanOrEqual(15);
  });
  it("plus épinglé après le QCM du 18 décembre", async () => {
    const { pinsFor } = await import("@/lib/training-pins");
    const linux = { name: "Linux & environnement IA", slug: "linux-environnement-ia" };
    expect(pinsFor(linux, null, "2026-12-18")).toHaveLength(5);
    expect(pinsFor(linux, null, "2026-12-19")).toEqual([]);
  });
});

describe("DS d'Algorithmique et programmation C", async () => {
  const { ALGO_C_QCM, isAlgoC } = await import("@/lib/qcm/algo-c");
  const { ALGO_C_DS } = await import("@/lib/revision/algo-c-ds");
  const { exerciseCount } = await import("@/lib/revision/maths-dst");

  it("reconnaît la matière, sans prendre le C++ ni les autres matières", () => {
    expect(isAlgoC({ name: "Algorithmique et Prog C", slug: "algorithmique-et-prog-c" })).toBe(true);
    expect(isAlgoC({ name: "Algorithmique C++", slug: "algo-cpp" })).toBe(false);
    expect(isAlgoC({ name: "Mathématiques pour Info", slug: "maths" })).toBe(false);
  });

  it("QCM : le complet reprend toutes les questions des 9 parties, ids uniques, 4 propositions distinctes", () => {
    const [complet, ...parts] = ALGO_C_QCM.quizzes;
    expect(complet.module).toBeNull();
    expect(parts).toHaveLength(9);
    expect(complet.questions).toEqual(parts.flatMap((p) => p.questions));
    expect(new Set(complet.questions.map((q) => q.id)).size).toBe(complet.questions.length);
    for (const q of complet.questions) {
      expect(new Set(q.choices).size, q.id).toBe(4);
      expect(q.answers.length, q.id).toBeGreaterThan(0);
      expect(q.answers.every((a) => a >= 0 && a <= 3), q.id).toBe(true);
    }
  });

  it("exercices : un DS blanc puis des exercices par thème, tous corrigés avec un cours rapide", () => {
    expect(ALGO_C_DS.chapters[0].exercises.every((e) => e.dst)).toBe(true);
    expect(exerciseCount(ALGO_C_DS)).toBeGreaterThanOrEqual(30);
    for (const c of ALGO_C_DS.chapters) {
      for (const e of c.exercises) {
        expect(e.solution.length, e.id).toBeGreaterThan(0);
        expect(ALGO_C_DS.lessons[e.lesson ?? c.lesson], e.id).toBeDefined();
      }
    }
  });
});
