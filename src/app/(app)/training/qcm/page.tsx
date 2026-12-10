"use client";

// Espace QCM : les QCM de révision de chaque matière (?set=… pour une seule), puis le déroulé d'un
// QCM (?id=…). Le meilleur score de chaque QCM est gardé dans le navigateur. Un set réservé à un
// groupe d'anglais n'est listé que pour ce groupe (lien direct toujours possible).
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CardsSkeleton } from "@/components/Skeleton";
import { QcmRunner } from "@/components/training/QcmRunner";
import { getMyCalendar } from "@/lib/api/calendar";
import { listSubjects } from "@/lib/api/library";
import { useData } from "@/lib/api/use-data";
import { readBest, type BestScore } from "@/lib/qcm/engine";
import { findQuiz, findSet, isSetVisible, QCM_SETS, qcmHref, qcmSetHref, setOfQuiz } from "@/lib/qcm/sets";
import type { Qcm, QcmSet } from "@/lib/qcm/types";

function BestBadge({ best }: { best: BestScore | null | undefined }) {
  if (!best) return <span className="text-[12.5px] text-ink-3">Pas encore fait</span>;
  const tone = best.percent >= 70 ? "text-ok" : best.percent >= 50 ? "text-ink" : "text-danger";
  return (
    <span className={`text-[12.5px] font-medium tabular-nums ${tone}`}>
      Meilleur score : {best.percent} %
    </span>
  );
}

function QuizCard({ quiz, best, label }: { quiz: Qcm; best: BestScore | null | undefined; label: string }) {
  return (
    <li>
      <Link
        href={qcmHref(quiz.id)}
        className="flex h-full flex-col gap-2 rounded-lg border border-line bg-surface p-4 transition-colors hover:border-ink-3"
      >
        <span className="text-[12px] font-semibold tracking-wide text-ink-3 uppercase">
          {label} {quiz.module}
        </span>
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

/** Les QCM d'une matière : QCM complets en grande carte, puis un QCM par module. */
function SetSection({ set, color, bests, single }: { set: QcmSet; color?: string | null; bests: Record<string, BestScore | null>; single: boolean }) {
  const complete = set.quizzes.filter((z) => z.module === null);
  const modules = set.quizzes.filter((z) => z.module !== null);
  const Title = single ? "p" : "h2";
  const part = set.partLabel ?? "Module";
  return (
    <section className="flex flex-col gap-3" aria-label={set.subjectLabel}>
      {!single && (
        <Title className="flex items-center gap-2 text-[17px] font-semibold text-ink">
          {color && <span aria-hidden className="h-4 w-1 rounded-full" style={{ background: color }} />}
          {set.subjectLabel}
        </Title>
      )}
      {complete.map((z) => (
        <Link
          key={z.id}
          href={qcmHref(z.id)}
          className="flex flex-col gap-3 rounded-xl border border-ink bg-surface p-5 transition-colors hover:bg-sunken sm:flex-row sm:items-center"
          style={color ? { boxShadow: `inset 5px 0 0 ${color}` } : undefined}
        >
          <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-sunken text-2xl">
            🎯
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-semibold tracking-wide text-ink-3 uppercase">
              {!modules.length ? `QCM complet · ${z.questions.length} questions` : set.partLabel ? `QCM complet · ${z.questions.length} questions, toutes les parties` : "QCM complet · tous les modules"}
            </span>
            <span className="block text-[18px] font-semibold text-ink">{z.title}</span>
            <span className="block text-[13.5px] text-ink-2">{z.description}</span>
            <span className="mt-1 block">
              <BestBadge best={bests[z.id]} />
            </span>
          </span>
          <span className="btn btn-primary h-10 shrink-0 self-start px-5 sm:self-center">{modules.length ? (set.completeAction ?? "S'entraîner au DST") : "Commencer"}</span>
        </Link>
      ))}
      {modules.length > 0 && (
        <>
          <h3 className="mt-2 text-base font-semibold">Un QCM par {part.toLowerCase()}</h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {modules.map((z) => (
              <QuizCard key={z.id} quiz={z} best={bests[z.id]} label={part} />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Hub({ sets, single, subjectFor }: { sets: QcmSet[]; single: QcmSet | undefined; subjectFor: (set: QcmSet) => { id: string; color: string } | undefined }) {
  const [bests, setBests] = useState<Record<string, BestScore | null>>({});
  useEffect(() => setBests(Object.fromEntries(QCM_SETS.flatMap((x) => x.quizzes).map((z) => [z.id, readBest(z.id)]))), []);
  const shown = single ? [single] : sets;
  // Questions différentes (un grand QCM de révision peut reprendre celles des QCM par partie).
  const total = new Set(shown.flatMap((x) => x.quizzes.flatMap((z) => z.questions))).size;
  const count = shown.reduce((n, x) => n + x.quizzes.length, 0);
  const back = single ? subjectFor(single) : undefined;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <Link href={back ? `/training?subject=${back.id}` : "/training"} className="text-[14px] text-ink-2 hover:text-ink">
          ← Entraînement
        </Link>
        <h1 className="page-title">QCM de révision</h1>
        <p className="text-ink-2">
          {single ? `${single.subjectLabel} · ` : ""}
          {count} QCM, {total} questions corrigées et expliquées à partir du cours.
          {single && sets.length > 1 && (
            <>
              {" "}
              <Link href={qcmHref()} className="underline underline-offset-2 hover:text-ink">
                Voir tous les QCM
              </Link>
            </>
          )}
        </p>
      </header>
      {shown.map((x) => (
        <SetSection key={x.id} set={x} color={subjectFor(x)?.color} bests={bests} single={Boolean(single)} />
      ))}
    </div>
  );
}

function QcmSpace() {
  const sp = useSearchParams();
  const quiz = findQuiz(sp.get("id"));
  const single = findSet(sp.get("set"));
  const { data, error } = useData(async () => {
    const [subjects, calendar] = await Promise.all([listSubjects(), getMyCalendar().catch(() => null)]);
    return { subjects, events: calendar?.events ?? null };
  }, []);
  const subjectFor = (set: QcmSet) => data?.subjects.find((x) => set.matches(x));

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
  if (quiz) {
    const set = setOfQuiz(quiz.id);
    // key : un autre QCM repart de zéro (réglages, réponses).
    return <QcmRunner key={quiz.id} quiz={quiz} color={set ? subjectFor(set)?.color : undefined} />;
  }
  if (!data && !error) return <CardsSkeleton />;
  // Matières ou emploi du temps illisibles : les QCM restent proposés (sans couleur ni filtre de groupe).
  return <Hub sets={QCM_SETS.filter((x) => isSetVisible(x, data?.events))} single={single} subjectFor={subjectFor} />;
}

export default function QcmPage() {
  return (
    <Suspense fallback={<CardsSkeleton />}>
      <QcmSpace />
    </Suspense>
  );
}
