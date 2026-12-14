"use client";

// Déroulé d'un QCM : réglages (correction immédiate ou mode examen), questions une par une,
// score final et revue des erreurs avec les explications du cours.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  isCorrect,
  onTwenty,
  prepareSession,
  readBest,
  saveBest,
  scoreSession,
  verdict,
  type BestScore,
  type QcmResult,
  type SessionQuestion,
} from "@/lib/qcm/engine";
import { qcmHref, qcmSetHref, setOfQuiz } from "@/lib/qcm/sets";
import type { Qcm } from "@/lib/qcm/types";

type Mode = "immediate" | "exam";
type Phase = "setup" | "play" | "done";

const LETTERS = ["A", "B", "C", "D"];

/** Code ou schéma d'une question, en police à chasse fixe (espaces et retours à la ligne gardés). */
function CodeBlock({ code }: { code: string }) {
  return <pre className="overflow-x-auto rounded-md border border-line bg-sunken p-3 font-mono text-[13.5px] leading-snug text-ink">{code}</pre>;
}

function KindBadge({ multiple }: { multiple: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-medium ${
        multiple ? "bg-focus/15 text-focus" : "bg-sunken text-ink-2"
      }`}
    >
      {multiple ? "Plusieurs réponses" : "Une seule réponse"}
    </span>
  );
}

/** Une proposition : bouton à cocher ; après correction, vert si bonne, rouge si cochée à tort. */
function Choice({
  letter,
  text,
  multiple,
  checked,
  revealed,
  good,
  onToggle,
}: {
  letter: string;
  text: string;
  multiple: boolean;
  checked: boolean;
  revealed: boolean;
  good: boolean;
  onToggle: () => void;
}) {
  let tone = checked ? "border-ink bg-sunken" : "border-line-strong bg-surface hover:border-ink-3";
  if (revealed) {
    if (good) tone = "border-ok bg-ok/10";
    else if (checked) tone = "border-danger bg-danger-bg";
    else tone = "border-line bg-surface opacity-70";
  }
  return (
    <button
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={checked}
      disabled={revealed}
      onClick={onToggle}
      className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left text-[15px] leading-snug text-ink transition-colors disabled:cursor-default ${tone}`}
    >
      <span
        aria-hidden
        className={`grid h-6 w-6 shrink-0 place-items-center text-[12px] font-semibold ${multiple ? "rounded-md" : "rounded-full"} ${
          checked ? "bg-ink text-bg" : "border border-line-strong text-ink-2"
        }`}
      >
        {letter}
      </span>
      <span className={`min-w-0 flex-1 break-words ${text.includes("\n") ? "font-mono text-[13.5px] whitespace-pre-wrap" : ""}`}>{text}</span>
      {revealed && good && <span className="shrink-0 text-[13px] font-semibold text-ok">✓ Bonne réponse</span>}
      {revealed && !good && checked && <span className="shrink-0 text-[13px] font-semibold text-danger">✗</span>}
    </button>
  );
}

function Explanation({ q, ok }: { q: SessionQuestion; ok: boolean }) {
  return (
    <div className={`rounded-lg border p-3.5 ${ok ? "border-ok/40 bg-ok/10" : "border-danger/40 bg-danger-bg"}`} role="status">
      <p className={`font-semibold ${ok ? "text-ok" : "text-danger"}`}>{ok ? "Bonne réponse" : "Mauvaise réponse"}</p>
      {!ok && (
        <p className="mt-1 text-[14px] text-ink">
          Réponse attendue : <strong>{q.answers.map((a) => `${LETTERS[a]}. ${q.choices[a]}`).join(" · ")}</strong>
        </p>
      )}
      <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{q.explanation}</p>
    </div>
  );
}

function Review({ questions, picks, onlyWrong }: { questions: SessionQuestion[]; picks: Record<string, number[]>; onlyWrong: boolean }) {
  const shown = questions
    .map((q, i) => ({ q, i, ok: isCorrect(q, picks[q.id] ?? []) }))
    .filter((x) => !onlyWrong || !x.ok);
  if (shown.length === 0) return <p className="rounded-lg border border-dashed border-line-strong p-4 text-ink-2">Aucune erreur : bravo !</p>;
  return (
    <ol className="flex flex-col gap-3">
      {shown.map(({ q, i, ok }) => {
        const mine = picks[q.id] ?? [];
        return (
          <li key={q.id} className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-ink-3">
              <span className={`font-semibold ${ok ? "text-ok" : "text-danger"}`}>{ok ? "✓ Juste" : "✗ Faux"}</span>
              <span>Question {i + 1}</span>
              {(q.module || q.topic) && <span>· {q.module ? `Module ${q.module}` : q.topic}</span>}
              <KindBadge multiple={q.multiple} />
            </div>
            <p className="font-medium text-ink">{q.q}</p>
            {q.code && <CodeBlock code={q.code} />}
            <ul className="flex flex-col gap-1 text-[14px]">
              {q.choices.map((c, k) => {
                const good = q.answers.includes(k);
                const picked = mine.includes(k);
                if (!good && !picked) return null;
                return (
                  <li key={k} className={`${good ? "text-ok" : "text-danger"} ${c.includes("\n") ? "font-mono text-[13px] whitespace-pre-wrap" : ""}`}>
                    {good ? "✓" : "✗"} {LETTERS[k]}. {c}
                    {picked && <span className="text-ink-3"> (votre réponse)</span>}
                  </li>
                );
              })}
              {mine.length === 0 && <li className="text-ink-3">Pas de réponse</li>}
            </ul>
            <p className="text-[14px] leading-relaxed text-ink-2">{q.explanation}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function QcmRunner({ quiz, color }: { quiz: Qcm; color?: string | null }) {
  const set = setOfQuiz(quiz.id);
  const backHref = set ? qcmSetHref(set.id) : qcmHref();
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<Mode>("immediate");
  const [shuffle, setShuffle] = useState(true);
  const [questions, setQuestions] = useState<SessionQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<Record<string, number[]>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<QcmResult | null>(null);
  const [retry, setRetry] = useState(false);
  const [best, setBest] = useState<BestScore | null>(null);
  const [onlyWrong, setOnlyWrong] = useState(true);
  useEffect(() => setBest(readBest(quiz.id)), [quiz.id]);

  const start = (onlyIds?: string[]) => {
    setQuestions(prepareSession(quiz, { shuffleQuestions: shuffle, shuffleChoices: true, onlyIds }));
    setIndex(0);
    setPicks({});
    setRevealed({});
    setResult(null);
    setRetry(Boolean(onlyIds));
    setOnlyWrong(true);
    setPhase("play");
    window.scrollTo({ top: 0 });
  };

  const finish = () => {
    const r = scoreSession(questions, picks);
    setResult(r);
    if (!retry) setBest(saveBest(quiz.id, r));
    setPhase("done");
    window.scrollTo({ top: 0 });
  };

  const current = questions[index];
  const mine = current ? (picks[current.id] ?? []) : [];
  const isRevealed = current ? Boolean(revealed[current.id]) : false;
  const last = index === questions.length - 1;
  const answered = useMemo(() => questions.filter((q) => (picks[q.id] ?? []).length > 0).length, [questions, picks]);

  const toggle = (k: number) => {
    if (!current || isRevealed) return;
    setPicks((p) => {
      const cur = p[current.id] ?? [];
      const next = current.multiple ? (cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k].sort()) : [k];
      return { ...p, [current.id]: next };
    });
  };

  const header = (
    <header className="flex flex-col gap-1.5">
      <Link href={backHref} className="text-[14px] text-ink-2 hover:text-ink">
        ← {set ? `QCM · ${set.subjectLabel}` : "Tous les QCM"}
      </Link>
      <h1 className="page-title" style={color ? { boxShadow: `inset 4px 0 0 ${color}`, paddingLeft: 12 } : undefined}>
        {quiz.title}
      </h1>
      <p className="text-ink-2">{quiz.description}</p>
    </header>
  );

  if (phase === "setup") {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <section className="flex flex-col gap-5 rounded-lg border border-line bg-surface p-5">
          <p className="text-[15px] text-ink">
            <strong>{quiz.questions.length} questions</strong> · 4 propositions chacune · il est indiqué si une ou plusieurs réponses sont attendues.
          </p>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium text-ink-2">Correction</legend>
            {(
              [
                ["immediate", "Correction immédiate", "La bonne réponse et l'explication s'affichent après chaque question."],
                ["exam", "Mode examen", "On répond à tout, la correction arrive à la fin, comme au DST."],
              ] as const
            ).map(([value, label, help]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${mode === value ? "border-ink bg-sunken" : "border-line-strong"}`}
              >
                <input type="radio" name="mode" className="mt-1" checked={mode === value} onChange={() => setMode(value)} />
                <span>
                  <span className="block font-medium text-ink">{label}</span>
                  <span className="block text-[13.5px] text-ink-2">{help}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2 text-[14.5px] text-ink">
            <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} />
            Mélanger l&apos;ordre des questions (les propositions sont toujours mélangées)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn btn-primary h-10 px-5" onClick={() => start()}>
              Commencer le QCM
            </button>
            {best && (
              <span className="text-[13.5px] text-ink-2">
                Meilleur score : <strong className="text-ink">{best.percent} %</strong> ({best.correct}/{best.total})
              </span>
            )}
          </div>
        </section>
      </div>
    );
  }

  if (phase === "done" && result) {
    const note = onTwenty(result);
    return (
      <div className="flex flex-col gap-6">
        {header}
        <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5" aria-live="polite">
          <p className="text-sm font-medium text-ink-3">{retry ? "Résultat · reprise des erreurs" : "Résultat"}</p>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="text-[2.4rem] leading-none font-semibold text-ink tabular-nums">
              {result.correct}
              <span className="text-[1.4rem] text-ink-3">/{result.total}</span>
            </p>
            <p className="text-[15px] text-ink-2 tabular-nums">
              {result.percent} % · {note.toLocaleString("fr-FR")} / 20
            </p>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-sunken" aria-hidden>
            <div className={`h-full ${result.percent >= 50 ? "bg-ok" : "bg-danger"}`} style={{ width: `${result.percent}%` }} />
          </div>
          <p className="text-[15px] text-ink">{verdict(result.percent)}</p>
          {best && !retry && (
            <p className="text-[13.5px] text-ink-3">
              Meilleur score sur ce QCM : {best.percent} % ({best.correct}/{best.total})
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {result.wrongIds.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={() => start(result.wrongIds)}>
                Refaire mes erreurs ({result.wrongIds.length})
              </button>
            )}
            <button type="button" className="btn" onClick={() => start()}>
              Recommencer tout le QCM
            </button>
            <Link href={backHref} className="btn">
              Autres QCM
            </Link>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Correction détaillée</h2>
            <div className="flex gap-1" role="group" aria-label="Questions affichées">
              <button type="button" className={`btn h-8 px-3 text-[13px] ${onlyWrong ? "btn-primary" : ""}`} onClick={() => setOnlyWrong(true)}>
                Mes erreurs ({result.wrongIds.length})
              </button>
              <button type="button" className={`btn h-8 px-3 text-[13px] ${!onlyWrong ? "btn-primary" : ""}`} onClick={() => setOnlyWrong(false)}>
                Toutes
              </button>
            </div>
          </div>
          <Review questions={questions} picks={picks} onlyWrong={onlyWrong} />
        </section>
      </div>
    );
  }

  if (!current) return null;
  const progress = Math.round(((index + (isRevealed || mode === "exam" ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-[14px] text-ink-2">
          <span className="min-w-0 truncate">{quiz.short}{retry ? " · reprise des erreurs" : ""}</span>
          <span className="shrink-0 tabular-nums">
            Question {index + 1} / {questions.length}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken" aria-hidden>
          <div className="h-full bg-ink transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <KindBadge multiple={current.multiple} />
          {(current.module || current.topic) && (
            <span className="text-[12.5px] text-ink-3">{current.module ? `Module ${current.module}` : current.topic}</span>
          )}
        </div>
        <h2 className="text-[17px] leading-snug font-semibold text-ink" id="qcm-question">
          {current.q}
        </h2>
        {current.code && <CodeBlock code={current.code} />}
        <div className="flex flex-col gap-2" role={current.multiple ? "group" : "radiogroup"} aria-labelledby="qcm-question">
          {current.choices.map((c, k) => (
            <Choice
              key={k}
              letter={LETTERS[k]}
              text={c}
              multiple={current.multiple}
              checked={mine.includes(k)}
              revealed={isRevealed}
              good={current.answers.includes(k)}
              onToggle={() => toggle(k)}
            />
          ))}
        </div>
        {isRevealed && <Explanation q={current} ok={isCorrect(current, mine)} />}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {mode === "exam" && index > 0 && (
            <button type="button" className="btn" onClick={() => setIndex(index - 1)}>
              Précédente
            </button>
          )}
          <button type="button" className="btn btn-ghost text-ink-2" onClick={finish}>
            {mode === "exam" ? `Terminer (${answered}/${questions.length} répondues)` : "Arrêter et voir le score"}
          </button>
        </div>
        {mode === "immediate" && !isRevealed ? (
          <button
            type="button"
            className="btn btn-primary h-10 px-5"
            disabled={mine.length === 0}
            onClick={() => setRevealed((r) => ({ ...r, [current.id]: true }))}
          >
            Valider
          </button>
        ) : last ? (
          <button type="button" className="btn btn-primary h-10 px-5" onClick={finish}>
            Voir mon résultat
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary h-10 px-5"
            onClick={() => {
              setIndex(index + 1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Question suivante
          </button>
        )}
      </div>
    </div>
  );
}
