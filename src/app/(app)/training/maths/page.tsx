"use client";

// Entraînement au DST de mathématiques : un DST blanc de 5 exercices puis des exercices par chapitre.
import { RevisionTraining } from "@/components/training/RevisionTraining";
import { exerciseCount, MATHS_DST } from "@/lib/revision/maths-dst";

export default function MathsTrainingPage() {
  const byChapter = exerciseCount(MATHS_DST) - MATHS_DST.chapters[0].exercises.length;
  return (
    <RevisionTraining
      set={MATHS_DST}
      exam="DST"
      intro={`un DST blanc de 5 exercices puis ${byChapter} exercices par chapitre, tous corrigés. Le DST porte sur Karnaugh (en problème), les fonctions et les logarithmes : chaque exercice a un bouton « Cours » pour revoir la méthode.`}
    />
  );
}
