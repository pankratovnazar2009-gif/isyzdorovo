"use client";

import { Plus, Repeat2 } from "lucide-react";
import type { QuickItem } from "@/lib/api/types";
import { fmtPortion } from "@/lib/client/labels";

type Props = { title: string; hint: string; items: QuickItem[]; busyKey: string | null; onAdd: (item: QuickItem) => void };

const label = (i: QuickItem) => (i.kind === "recipe" ? i.name : i.food.name);
const detail = (i: QuickItem) =>
  [i.kind === "recipe" ? (i.portion !== 1 ? `${fmtPortion(i.portion)} порції` : null) : i.food.grams ? `${i.food.grams} г` : null, i.times > 1 ? `${i.times} рази за місяць` : null]
    .filter(Boolean)
    .join(" · ");

/** Записати одним дотиком те, що їв учора або їси регулярно. */
export function QuickPicks({ title, hint, items, busyKey, onAdd }: Props) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h2 className="flex items-center gap-2 font-heading text-lead font-bold">
        <Repeat2 size={18} aria-hidden /> {title}
      </h2>
      <p className="-mt-1 text-label text-muted">{hint}</p>
      <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((i) => (
          <li key={i.key} className="shrink-0">
            <button
              type="button"
              onClick={() => onAdd(i)}
              disabled={busyKey !== null}
              aria-label={`Записати «${label(i)}»`}
              className={`card flex w-48 items-start gap-2 rounded-md p-3 text-left transition-[background-color,transform] duration-[var(--duration-micro)] hover:bg-surface-2 active:scale-[0.97] disabled:opacity-60 ${busyKey === i.key ? "animate-pulse" : ""}`}
            >
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-small font-bold leading-snug">{label(i)}</span>
                {detail(i) ? <span className="mt-1 block text-label text-muted">{detail(i)}</span> : null}
              </span>
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent" aria-hidden>
                <Plus size={16} strokeWidth={2.6} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
