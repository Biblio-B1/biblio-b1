// Liste des éléments épinglés de l'Entraînement (badge « Épinglé », toujours en tête de liste).
import Link from "next/link";
import type { TrainingPin } from "@/lib/training-pins";

function PinRow({ pin, color, pinned = true }: { pin: TrainingPin; color?: string | null; pinned?: boolean }) {
  const body = (
    <>
      <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-sunken text-base">
        {pin.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {pinned && (
            <span className="rounded bg-ink px-1.5 py-0.5 text-[10.5px] font-bold tracking-wide text-bg uppercase">Épinglé</span>
          )}
          <span className="min-w-0 text-[14.5px] font-semibold text-ink">{pin.title}</span>
        </span>
        <span className="mt-0.5 block truncate text-xs text-ink-2">{pin.description}</span>
      </span>
      <span className="btn btn-primary hidden h-8 shrink-0 px-3 text-xs sm:inline-flex">{pin.action}</span>
      <span aria-hidden className="shrink-0 text-lg text-ink-2 sm:hidden">
        {pin.external ? "↗" : "→"}
      </span>
    </>
  );
  const cls = "flex items-center gap-3 p-3.5 transition-colors hover:bg-sunken";
  const style = color ? { boxShadow: `inset 4px 0 0 ${color}` } : undefined;
  return (
    <li>
      {pin.external ? (
        <a href={pin.href} target="_blank" rel="noopener noreferrer" className={cls} style={style}>
          {body}
        </a>
      ) : (
        <Link href={pin.href} className={cls} style={style}>
          {body}
        </Link>
      )}
    </li>
  );
}

export function PinnedTraining({
  pins,
  colorFor,
  pinned = true,
}: {
  pins: TrainingPin[];
  colorFor: (pin: TrainingPin) => string | null | undefined;
  pinned?: boolean;
}) {
  if (pins.length === 0) return null;
  return (
    <section aria-label={pinned ? "Épinglés" : "Révisions"} className="flex flex-col gap-2">
      <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line-strong bg-surface">
        {pins.map((p) => (
          <PinRow key={p.id} pin={p} color={colorFor(p)} pinned={pinned} />
        ))}
      </ul>
    </section>
  );
}
