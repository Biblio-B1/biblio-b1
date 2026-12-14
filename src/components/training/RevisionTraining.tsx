"use client";

// Page d'entraînement à un contrôle (pas un QCM) : un sujet blanc puis des exercices par chapitre. Pour
// chacun, un cours rapide (avec le lien vers le cours complet dans Biblio quand il existe), un indice,
// la correction détaillée, et une auto-évaluation « Réussi / À revoir » gardée dans le navigateur.
import Link from "next/link";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { listSubjects } from "@/lib/api/library";
import { useData } from "@/lib/api/use-data";
import { daysBetween, todayKeyInParis } from "@/lib/calendar-view";
import { exerciseCount, lessonFor, type MathExercise, type MathLesson, type RevisionSet } from "@/lib/revision/maths-dst";
import { docHref } from "@/lib/routes";

type Mark = "ok" | "review";
const keyOf = (setId: string) => `bb1-revision:${setId}`;

function readMarks(setId: string): Record<string, Mark> {
  try {
    return JSON.parse(window.localStorage.getItem(keyOf(setId)) ?? "{}") as Record<string, Mark>;
  } catch {
    return {};
  }
}
function writeMarks(setId: string, m: Record<string, Mark>) {
  try {
    window.localStorage.setItem(keyOf(setId), JSON.stringify(m));
  } catch {
    // stockage indisponible : l'auto-évaluation reste affichée sans être gardée
  }
}

const LEVELS = { 1: "★", 2: "★★", 3: "★★★" } as const;

function LessonPanel({ lesson }: { lesson: MathLesson }) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-line bg-sunken p-3.5">
      <p className="text-[13px] font-semibold text-ink">📘 Cours rapide · {lesson.title}</p>
      <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[14px] leading-relaxed text-ink">
        {lesson.points.map((p, i) => (
          <li key={i}>{p}</li>
        ))}
      </ul>
      {lesson.doc && (
        <Link href={docHref(lesson.doc.id)} className="self-start text-[13.5px] font-medium text-ink underline underline-offset-2 hover:text-ink-2">
          Ouvrir le cours complet : {lesson.doc.title}
          {lesson.doc.where ? ` (${lesson.doc.where})` : ""} →
        </Link>
      )}
    </div>
  );
}

function ExerciseCard({ ex, chapterId, lesson, mark, onMark }: { ex: MathExercise; chapterId: string; lesson?: MathLesson; mark?: Mark; onMark: (m: Mark | null) => void }) {
  const [course, setCourse] = useState(false);
  const [hint, setHint] = useState(false);
  const [solution, setSolution] = useState(false);
  const key = `${chapterId}-${ex.id}`;
  return (
    <li
      id={key}
      className={`flex flex-col gap-3 rounded-lg border bg-surface p-4 sm:p-5 ${mark === "ok" ? "border-ok/50" : mark === "review" ? "border-danger/50" : "border-line"}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12.5px] text-ink-3" title={`Niveau ${ex.level}`}>
          {LEVELS[ex.level]}
        </span>
        <h3 className="text-[15.5px] font-semibold text-ink">{ex.title}</h3>
        {ex.dst && <span className="rounded bg-ink px-1.5 py-0.5 text-[10.5px] font-bold tracking-wide text-bg uppercase">Type DST</span>}
        {mark && (
          <span className={`ml-auto text-[12.5px] font-semibold ${mark === "ok" ? "text-ok" : "text-danger"}`}>
            {mark === "ok" ? "✓ Réussi" : "À revoir"}
          </span>
        )}
      </div>
      <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink">{ex.statement}</p>
      {ex.code && <pre className="overflow-x-auto rounded-md border border-line bg-sunken p-3 font-mono text-[13.5px] leading-snug text-ink">{ex.code}</pre>}

      <div className="flex flex-wrap gap-2">
        {lesson && (
          <button type="button" className="btn h-9" aria-expanded={course} onClick={() => setCourse(!course)}>
            {course ? "Masquer le cours" : "📘 Cours"}
          </button>
        )}
        {ex.hint && (
          <button type="button" className="btn h-9" aria-expanded={hint} onClick={() => setHint(!hint)}>
            {hint ? "Masquer l'indice" : "Indice"}
          </button>
        )}
        <button type="button" className={`btn h-9 ${solution ? "" : "btn-primary"}`} aria-expanded={solution} onClick={() => setSolution(!solution)}>
          {solution ? "Masquer la correction" : "Voir la correction"}
        </button>
      </div>

      {course && lesson && <LessonPanel lesson={lesson} />}
      {hint && ex.hint && <p className="rounded-md border border-line bg-sunken px-3 py-2 text-[14px] text-ink-2">💡 {ex.hint}</p>}

      {solution && (
        <div className="flex flex-col gap-3 rounded-md border border-ok/40 bg-ok/10 p-3.5">
          <p className="text-[13px] font-semibold text-ok">Correction</p>
          <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-[14.5px] leading-relaxed text-ink">
            {ex.solution.map((s, i) => (
              <li key={i} className={s.includes("\n") ? "list-none -ml-5" : ""}>
                {s.includes("\n") ? (
                  <pre className="overflow-x-auto rounded-md border border-line bg-surface p-2.5 font-mono text-[13px] leading-snug">{s}</pre>
                ) : (
                  s
                )}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-2 border-t border-ok/30 pt-3">
            <span className="text-[13.5px] text-ink-2">Je l&apos;ai :</span>
            <button type="button" className={`btn h-8 px-3 text-[13px] ${mark === "ok" ? "btn-primary" : ""}`} onClick={() => onMark(mark === "ok" ? null : "ok")}>
              ✓ Réussi
            </button>
            <button type="button" className={`btn h-8 px-3 text-[13px] ${mark === "review" ? "btn-primary" : ""}`} onClick={() => onMark(mark === "review" ? null : "review")}>
              À revoir
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

/**
 * `exam` : nom du contrôle (« DST », « DS ») ; `intro` : phrase sous le titre. Sans date de contrôle
 * dans le jeu, la date n'est pas affichée.
 */
export function RevisionTraining({ set, exam, intro }: { set: RevisionSet; exam: string; intro: ReactNode }) {
  const total = exerciseCount(set);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [onlyReview, setOnlyReview] = useState(false);
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    setMarks(readMarks(set.id));
    setToday(todayKeyInParis());
  }, [set.id]);
  const { data: subjects } = useData(listSubjects, []);
  const subject = subjects?.find(set.matches);

  const mark = (id: string, m: Mark | null) => {
    setMarks((prev) => {
      const next = { ...prev };
      if (m) next[id] = m;
      else delete next[id];
      writeMarks(set.id, next);
      return next;
    });
  };
  const done = useMemo(() => Object.values(marks).filter((m) => m === "ok").length, [marks]);
  const toReview = useMemo(() => Object.values(marks).filter((m) => m === "review").length, [marks]);
  const days = today && set.examDate ? daysBetween(today, set.examDate) : null;
  const examLabel = set.examDate
    ? new Date(`${set.examDate}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
    : null;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <Link href={subject ? `/training?subject=${subject.id}` : "/training"} className="text-[14px] text-ink-2 hover:text-ink">
          ← Entraînement
        </Link>
        <h1 className="page-title" style={subject ? { boxShadow: `inset 4px 0 0 ${subject.color}`, paddingLeft: 12 } : undefined}>
          {set.title}
        </h1>
        <p className="text-ink-2">
          {set.subjectLabel} · {intro}
        </p>
      </header>

      <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        {examLabel ? (
          <p className="text-[15px] text-ink">
            📅 {exam} le <strong>{examLabel}</strong>
            {days !== null && days >= 0 && <span className="text-ink-2"> · {days === 0 ? "aujourd'hui" : `dans ${days} jour${days > 1 ? "s" : ""}`}</span>}
          </p>
        ) : (
          <p className="text-[15px] text-ink-2">📅 Date du {exam} pas encore dans le calendrier</p>
        )}
        <div className="flex flex-col gap-1.5 sm:w-64">
          <p className="text-[13px] text-ink-2">
            {done}/{total} réussis{toReview ? ` · ${toReview} à revoir` : ""}
          </p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken" aria-hidden>
            <div className="h-full bg-ok" style={{ width: `${(done / total) * 100}%` }} />
          </div>
        </div>
      </section>

      <nav aria-label="Chapitres" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {set.chapters.map((c) => (
          <a
            key={c.id}
            href={`#chap-${c.id}`}
            className="h-8 shrink-0 rounded-full border border-line px-3 text-[13.5px] leading-[30px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
          >
            {c.title}
          </a>
        ))}
      </nav>
      <label className="flex items-center gap-2 text-[14px] text-ink">
        <input type="checkbox" checked={onlyReview} onChange={(e) => setOnlyReview(e.target.checked)} />
        Afficher seulement les exercices « à revoir » et pas encore faits
      </label>

      {set.chapters.map((c, ci) => {
        const exercises = c.exercises.filter((ex) => !onlyReview || marks[`${c.id}-${ex.id}`] !== "ok");
        if (exercises.length === 0) return null;
        return (
          <section key={c.id} id={`chap-${c.id}`} className="flex scroll-mt-20 flex-col gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[17px] font-semibold text-ink">
                {ci + 1}. {c.title}
              </h2>
              <p className="text-[12.5px] text-ink-3">D&apos;après : {c.source}</p>
            </div>
            <ol className="flex flex-col gap-3">
              {exercises.map((ex) => (
                <ExerciseCard key={ex.id} ex={ex} chapterId={c.id} lesson={lessonFor(set, c, ex)} mark={marks[`${c.id}-${ex.id}`]} onMark={(m) => mark(`${c.id}-${ex.id}`, m)} />
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
