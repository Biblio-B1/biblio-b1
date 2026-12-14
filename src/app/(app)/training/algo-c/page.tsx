"use client";

// Entraînement au DS d'Algorithmique et programmation C, partie « écrire du code » : un DS blanc au
// format des examens B1 puis des exercices corrigés par thème. La partie « comprendre un code ou un
// diagramme » est dans les QCM de la matière.
import Link from "next/link";
import { RevisionTraining } from "@/components/training/RevisionTraining";
import { qcmSetHref } from "@/lib/qcm/sets";
import { ALGO_C_DS } from "@/lib/revision/algo-c-ds";
import { exerciseCount } from "@/lib/revision/maths-dst";

export default function AlgoCTrainingPage() {
  const byChapter = exerciseCount(ALGO_C_DS) - ALGO_C_DS.chapters[0].exercises.length;
  return (
    <RevisionTraining
      set={ALGO_C_DS}
      exam="DS"
      intro={
        <>
          un DS blanc de {ALGO_C_DS.chapters[0].exercises.length} exercices (comme l&apos;examen : tracer, corriger, algorithme, programme, tableau)
          puis {byChapter} exercices de code corrigés par thème. Écrivez votre code sur papier avant d&apos;ouvrir la correction. L&apos;autre moitié du DS
          (comprendre un code ou un organigramme) se travaille avec{" "}
          <Link href={qcmSetHref("algo-c")} className="font-medium text-ink underline underline-offset-2">
            les QCM de C
          </Link>
          .
        </>
      }
    />
  );
}
