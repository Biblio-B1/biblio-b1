// Accueil : accès direct aux révisions épinglées des prochains contrôles
// (site de révision du DST de maths).
import Link from "next/link";
import { todayKeyInParis } from "@/lib/calendar-view";
import { MATHS_DST } from "@/lib/revision/maths-dst";

/** Site statique de révision du DST de maths (public/dst-maths). */
export const MATHS_SITE_HREF = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/dst-maths/index.html`;

type Shortcut = {
  key: string;
  href: string;
  /** Page statique hors de l'application Next (lien <a> classique). */
  staticPage?: boolean;
  icon: string;
  title: string;
  detail: string;
  action: string;
  until?: string;
  color?: string | null;
};

type Subject = { name: string; slug: string; color?: string | null };

export function QcmShortcut({ subjects }: { subjects: Subject[] }) {
  const today = todayKeyInParis();
  const shortcuts: Shortcut[] = [
    {
      key: "maths-site",
      href: MATHS_SITE_HREF,
      staticPage: true,
      icon: "🧮",
      title: "Pour le DST de maths",
      detail: "Cours, DST blanc chronométré, exercices corrigés et formulaire : Karnaugh, fonctions, dérivées, limites",
      action: "Ouvrir",
      until: MATHS_DST.examDate,
      color: subjects.find((s) => MATHS_DST.matches(s))?.color,
    },
  ];
  // Après chaque contrôle, son raccourci disparaît de l'accueil.
  const visible = shortcuts.filter((s) => !s.until || today <= s.until);
  if (visible.length === 0) return null;
  return (
    <div className="flex flex-col gap-2.5">
      {visible.map((s) => {
        const className =
          "group flex items-center gap-3.5 rounded-xl border border-line-strong bg-surface p-4 transition-colors hover:border-ink";
        const style = s.color ? { boxShadow: `inset 5px 0 0 ${s.color}` } : undefined;
        const body = (
          <>
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-sunken text-xl">
              {s.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] leading-snug font-semibold text-ink">{s.title}</span>
              <span className="block text-[13px] text-ink-2">{s.detail}</span>
            </span>
            <span className="btn btn-primary hidden h-9 shrink-0 px-4 sm:inline-flex">{s.action}</span>
            <span aria-hidden className="shrink-0 text-lg text-ink-2 transition-transform group-hover:translate-x-0.5 sm:hidden">
              →
            </span>
          </>
        );
        return s.staticPage ? (
          <a key={s.key} href={s.href} className={className} style={style}>
            {body}
          </a>
        ) : (
          <Link key={s.key} href={s.href} className={className} style={style}>
            {body}
          </Link>
        );
      })}
    </div>
  );
}
