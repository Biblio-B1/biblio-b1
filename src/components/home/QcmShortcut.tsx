// Accueil : accès direct aux QCM de révision d'Infrastructures et Systèmes pour la Data (DST).
import Link from "next/link";
import { INFRA_DATA_QCM } from "@/lib/qcm/infra-data";
import { todayKeyInParis } from "@/lib/calendar-view";
import { qcmSetHref } from "@/lib/qcm/sets";

export function QcmShortcut({ color }: { color?: string | null }) {
  // Après les contrôles, l'accès rapide disparaît de l'accueil (les QCM restent dans l'Entraînement).
  if (INFRA_DATA_QCM.until && todayKeyInParis() > INFRA_DATA_QCM.until) return null;
  const total = INFRA_DATA_QCM.quizzes.reduce((n, z) => n + z.questions.length, 0);
  return (
    <Link
      href={qcmSetHref(INFRA_DATA_QCM.id)}
      className="group flex items-center gap-3.5 rounded-xl border border-line-strong bg-surface p-4 transition-colors hover:border-ink"
      style={color ? { boxShadow: `inset 5px 0 0 ${color}` } : undefined}
    >
      <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-sunken text-xl">
        🎯
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] leading-snug font-semibold text-ink">
          S&apos;entraîner au DST — QCM Infrastructure &amp; Système Data
        </span>
        <span className="block text-[13px] text-ink-2">
          {INFRA_DATA_QCM.quizzes.length} QCM (un par module + un complet) · {total} questions corrigées et expliquées
        </span>
      </span>
      <span className="btn btn-primary hidden h-9 shrink-0 px-4 sm:inline-flex">Commencer</span>
      <span aria-hidden className="shrink-0 text-lg text-ink-2 transition-transform group-hover:translate-x-0.5 sm:hidden">
        →
      </span>
    </Link>
  );
}
