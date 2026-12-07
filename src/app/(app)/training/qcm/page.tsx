"use client";

// Espace QCM de la matière « Infrastructures et Systèmes pour la Data » : choix du QCM (DST complet
// ou un module) puis déroulé (?id=…). Le meilleur score de chaque QCM est gardé dans le navigateur.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CardsSkeleton } from "@/components/Skeleton";
import { QcmRunner } from "@/components/training/QcmRunner";
import { listSubjects } from "@/lib/api/library";
import { useData } from "@/lib/api/use-data";
import { readBest, type BestScore } from "@/lib/qcm/engine";
import { findQuiz, INFRA_DATA_QCM, isInfraDataSubject, qcmHref } from "@/lib/qcm/infra-data";
import type { Qcm } from "@/lib/qcm/types";

function BestBadge({ best }: { best: BestScore | null | undefined }) {
  if (!best) return <span className="text-[12.5px] text-ink-3">Pas encore fait</span>;
  const tone = best.percent >= 70 ? "text-ok" : best.percent >= 50 ? "text-ink" : "text-danger";
  return (
    <span className={`text-[12.5px] font-medium tabular-nums ${tone}`}>
      Meilleur score : {best.percent} %
    </span>
  );
}

function QuizCard({ quiz, best }: { quiz: Qcm; best: BestScore | null | undefined }) {
  return (
    <li>
      <Link
        href={qcmHref(quiz.id)}
        className="flex h-full flex-col gap-2 rounded-lg border border-line bg-surface p-4 transition-colors hover:border-ink-3"
      >
        <span className="text-[12px] font-semibold tracking-wide text-ink-3 uppercase">Module {quiz.module}</span>
        <span className="text-[15px] leading-snug font-semibold text-ink">{quiz.title.replace(/^Module \d+ · /, "")}</span>
        <span className="line-clamp-2 text-[13.5px] text-ink-2">{quiz.description}</span>
        <span className="mt-auto flex items-center justify-between gap-2 pt-1">
          <span className="text-[12.5px] text-ink-3">{quiz.questions.length} questions</span>
          <BestBadge best={best} />
        </span>
      </Link>
    </li>
  );
}

function Hub({ subjectId, color }: { subjectId?: string; color?: string | null }) {
  const [bests, setBests] = useState<Record<string, BestScore | null>>({});
  useEffect(() => setBests(Object.fromEntries(INFRA_DATA_QCM.quizzes.map((z) => [z.id, readBest(z.id)]))), []);
  const [dst, ...modules] = INFRA_DATA_QCM.quizzes;
  const total = INFRA_DATA_QCM.quizzes.reduce((n, z) => n + z.questions.length, 0);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <Link href={subjectId ? `/training?subject=${subjectId}` : "/training"} className="text-[14px] text-ink-2 hover:text-ink">
          ← Entraînement
        </Link>
        <h1 className="page-title">QCM de révision</h1>
        <p className="text-ink-2">
          {INFRA_DATA_QCM.subjectLabel} · {INFRA_DATA_QCM.quizzes.length} QCM, {total} questions corrigées et expliquées à partir du cours.
        </p>
      </header>

      <Link
        href={qcmHref(dst.id)}
        className="flex flex-col gap-3 rounded-xl border border-ink bg-surface p-5 transition-colors hover:bg-sunken sm:flex-row sm:items-center"
        style={color ? { boxShadow: `inset 5px 0 0 ${color}` } : undefined}
      >
        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-sunken text-2xl">
          🎯
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-semibold tracking-wide text-ink-3 uppercase">QCM complet · tous les modules</span>
          <span className="block text-[18px] font-semibold text-ink">{dst.title}</span>
          <span className="block text-[13.5px] text-ink-2">{dst.description}</span>
          <span className="mt-1 block">
            <BestBadge best={bests[dst.id]} />
          </span>
        </span>
        <span className="btn btn-primary h-10 shrink-0 self-start px-5 sm:self-center">S&apos;entraîner au DST</span>
      </Link>

      <section className="flex flex-col gap-3" aria-labelledby="qcm-modules">
        <h2 id="qcm-modules" className="text-base font-semibold">
          Un QCM par module
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {modules.map((z) => (
            <QuizCard key={z.id} quiz={z} best={bests[z.id]} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function QcmSpace() {
  const sp = useSearchParams();
  const quiz = findQuiz(sp.get("id"));
  const { data: subjects } = useData(listSubjects, []);
  const subject = subjects?.find(isInfraDataSubject);

  if (sp.get("id") && !quiz) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-ink-2">Ce QCM n&apos;existe pas.</p>
        <Link href={qcmHref()} className="btn self-start">
          Voir les QCM
        </Link>
      </div>
    );
  }
  // key : un autre QCM repart de zéro (réglages, réponses).
  return quiz ? <QcmRunner key={quiz.id} quiz={quiz} color={subject?.color} /> : <Hub subjectId={subject?.id} color={subject?.color} />;
}

export default function QcmPage() {
  return (
    <Suspense fallback={<CardsSkeleton />}>
      <QcmSpace />
    </Suspense>
  );
}
