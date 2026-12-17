"use client";

import { CardsSkeleton } from "@/components/Skeleton";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Spine } from "@/components/layout/Spine";
import { ExerciseCard } from "@/components/training/ExerciseCard";
import { PinnedTraining } from "@/components/training/PinnedTraining";
import { getMyCalendar } from "@/lib/api/calendar";
import { listSubjects } from "@/lib/api/library";
import { getMyProgress, listAllExercises } from "@/lib/api/training";
import { filterExercises, summarizeBySubject, withStatus, type Lang, type Summary } from "@/lib/api/training-core";
import { useData } from "@/lib/api/use-data";
import { PROGRESS_STATUS_LABELS, PROGRESS_STATUS_VALUES, parseStatus } from "@/lib/labels";
import { pinsFor, unpinnedTrainingFor } from "@/lib/training-pins";
import { qcmSetHref, unpinnedQcmSetsForSubject } from "@/lib/qcm/sets";

const LANGS = ["fr", "en"] as const;
const PAGE_SIZE = 50;

function Bar({ s }: { s: Summary }) {
  const pct = (n: number) => (s.total ? (n / s.total) * 100 : 0);
  return (
    <div
      role="img"
      aria-label={`${s.mastered} maîtrisés, ${s.doing} en cours, ${s.todo} à faire sur ${s.total}`}
      className="flex h-1.5 w-full overflow-hidden rounded-full bg-sunken"
    >
      <span className="bg-ink" style={{ width: `${pct(s.mastered)}%` }} />
      <span className="bg-ink-3" style={{ width: `${pct(s.doing)}%` }} />
    </div>
  );
}

function Training() {
  const sp = useSearchParams();
  const router = useRouter();
  const { data, error } = useData(async () => {
    const [subjects, exercises, progress, calendar] = await Promise.all([
      listSubjects(),
      listAllExercises(),
      getMyProgress(),
      // Emploi du temps : pour ne montrer les QCM d'un groupe d'anglais qu'à ce groupe.
      getMyCalendar().catch(() => null),
    ]);
    return { subjects, all: withStatus(exercises, progress), events: calendar?.events ?? null };
  }, []);
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (!data) return <CardsSkeleton />;
  const { subjects, all, events } = data;
  const subject = subjects.find((s) => s.id === sp.get("subject"));
  const status = parseStatus(sp.get("status") ?? undefined);
  const rawLang = sp.get("lang") ?? "";
  const lang = (LANGS as readonly string[]).includes(rawLang) ? (rawLang as Lang) : undefined;
  const q = sp.get("q")?.slice(0, 200).trim() || undefined;
  const page = Math.min(Math.max(Number.parseInt(sp.get("page") ?? "1", 10) || 1, 1), 1000);

  const subjectQcmSets = unpinnedQcmSetsForSubject(subject, events);
  const unpinnedRevisions = unpinnedTrainingFor(subject, events);
  const rows = filterExercises(all, { subjectId: subject?.id, status, lang, q });
  const hasNext = rows.length > page * PAGE_SIZE;
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const bySubject = summarizeBySubject(all);
  const byId = new Map(subjects.map((s) => [s.id, s]));

  const href = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const cur: Record<string, string | undefined> = { subject: subject?.id, status, lang, q, ...over };
    for (const [k, v] of Object.entries(cur)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/training?${s}` : "/training";
  };
  const chip = (active: boolean) =>
    `h-8 shrink-0 rounded-full border px-3 text-[13.5px] leading-[30px] transition-colors ${
      active ? "border-ink bg-ink text-bg" : "border-line text-ink-2 hover:border-line-strong hover:text-ink"
    }`;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-1">
        <h1 className="page-title">Entraînement</h1>
        <p className="text-ink-2">Suivez votre avancée exercice par exercice.</p>
      </header>

      {/* Épinglés : toujours en tête (ceux de la matière choisie, ou les principaux de toutes). */}
      <PinnedTraining pins={pinsFor(subject, events)} colorFor={(pin) => (subject ?? subjects.find((s) => pin.matches(s)))?.color} />

      {unpinnedRevisions.length > 0 && (
        <section aria-label="Révisions" className="flex flex-col gap-3">
          <h2 className="text-[17px] font-semibold text-ink">Révisions</h2>
          <PinnedTraining
            pins={unpinnedRevisions}
            pinned={false}
            colorFor={(pin) => (subject ?? subjects.find((s) => pin.matches(s)))?.color}
          />
        </section>
      )}

      {subjectQcmSets.length > 0 && (
        <section aria-label={subject ? `QCM de ${subject.name}` : "QCM"} className="flex flex-col gap-3">
          <h2 className="text-[17px] font-semibold text-ink">{subject ? "QCM de la matière" : "QCM"}</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {subjectQcmSets.map((set) => (
              <li key={set.id}>
                <Link
                  href={qcmSetHref(set.id)}
                  className="flex h-full items-center gap-3.5 rounded-xl border border-line-strong bg-surface p-4 transition-colors hover:border-ink"
                  style={
                    (subject ?? subjects.find((s) => set.matches(s)))?.color
                      ? { boxShadow: `inset 5px 0 0 ${(subject ?? subjects.find((s) => set.matches(s)))!.color}` }
                      : undefined
                  }
                >
                  <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-sunken text-xl">
                    🎯
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] leading-snug font-semibold text-ink">QCM {set.subjectLabel}</span>
                    <span className="block text-[13px] text-ink-2">
                      {set.quizzes.length} QCM · {set.quizzes.reduce((n, z) => n + z.questions.length, 0)} questions corrigées et expliquées
                    </span>
                  </span>
                  <span aria-hidden className="shrink-0 text-lg text-ink-2">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2" aria-label="Progression par matière">
        {subjects
          .filter((s) => bySubject.get(s.id)?.total)
          .map((s) => {
            const sum = bySubject.get(s.id)!;
            return (
              <li key={s.id}>
                <Link href={href({ subject: s.id, page: undefined })} className="flex flex-col gap-1.5">
                  <span className="flex items-center gap-2 text-[14px]">
                    <Spine color={s.color} />
                    <span className="min-w-0 flex-1 truncate text-ink">{s.name}</span>
                    <span className="text-[12.5px] text-ink-3 tabular-nums">
                      {sum.mastered}/{sum.total}
                    </span>
                  </span>
                  <Bar s={sum} />
                </Link>
              </li>
            );
          })}
      </ul>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const value = String(new FormData(e.currentTarget).get("q") ?? "").trim();
          router.push(href({ q: value || undefined, page: undefined }));
        }}
      >
        <input name="q" defaultValue={q} placeholder="Rechercher un exercice" aria-label="Rechercher un exercice" className="input h-9 min-w-0 flex-1" />
        <button className="btn h-9">Chercher</button>
      </form>

      <nav aria-label="Filtres" className="flex flex-col gap-2">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          <Link href={href({ subject: undefined, page: undefined })} aria-current={!subject ? "page" : undefined} className={chip(!subject)}>
            Toutes matières
          </Link>
          {subjects.map((s) => (
            <Link key={s.id} href={href({ subject: s.id, page: undefined })} aria-current={subject?.id === s.id ? "page" : undefined} className={chip(subject?.id === s.id)}>
              {s.name}
            </Link>
          ))}
        </div>
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
          <Link href={href({ status: undefined, page: undefined })} aria-current={!status ? "page" : undefined} className={chip(!status)}>
            Tous statuts
          </Link>
          {PROGRESS_STATUS_VALUES.map((s) => (
            <Link key={s} href={href({ status: s, page: undefined })} aria-current={status === s ? "page" : undefined} className={chip(status === s)}>
              {PROGRESS_STATUS_LABELS[s]}
            </Link>
          ))}
          <span aria-hidden className="mx-1 w-px shrink-0 bg-line" />
          <Link href={href({ lang: undefined, page: undefined })} aria-current={!lang ? "page" : undefined} className={chip(!lang)}>
            FR et EN
          </Link>
          {LANGS.map((l) => (
            <Link key={l} href={href({ lang: l, page: undefined })} aria-current={lang === l ? "page" : undefined} className={chip(lang === l)}>
              {l === "fr" ? "Français" : "English"}
            </Link>
          ))}
        </div>
      </nav>

      {shown.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line-strong p-6 text-ink-2">
          Aucun exercice ne correspond. Essayez un autre mot ou retirez un filtre.
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
          {shown.map((e) => {
            const s = e.subjectId ? byId.get(e.subjectId) : undefined;
            return (
              <ExerciseCard key={e.id} id={e.id} title={e.title} number={e.number} lang={e.lang} status={e.status} subjectName={s?.name} color={s?.color ?? null} />
            );
          })}
        </ul>
      )}

      {(page > 1 || hasNext) && (
        <nav aria-label="Pagination" className="flex items-center justify-between text-[14px]">
          {page > 1 ? (
            <Link className="btn" href={href({ page: String(page - 1) })}>
              Précédent
            </Link>
          ) : (
            <span />
          )}
          <span className="text-ink-3">Page {page}</span>
          {hasNext ? (
            <Link className="btn" href={href({ page: String(page + 1) })}>
              Suivant
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}

export default function TrainingPage() {
  return (
    <Suspense fallback={null}>
      <Training />
    </Suspense>
  );
}
