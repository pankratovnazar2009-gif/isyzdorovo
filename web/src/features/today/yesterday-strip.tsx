import { History } from "lucide-react";
import type { PlanView } from "@/lib/api/types";
import { SLOT_UK } from "@/lib/client/labels";
import type { MealSlot } from "@/lib/domain/schemas";

type Props = { items: PlanView["yesterday"]; busySlot: MealSlot | null; onRepeat: (slot: MealSlot) => void };

/** «Як учора»: поставити в прийом їжі ту саму страву, що була вчора (лише де сьогодні інша). */
export function YesterdayStrip({ items, busySlot, onRepeat }: Props) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="yday-title" className="flex flex-col gap-2">
      <h2 id="yday-title" className="flex items-center gap-2 text-small font-bold text-muted">
        <History size={16} aria-hidden /> Хочеш як учора?
      </h2>
      <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((y) => (
          <li key={y.slot} className="shrink-0">
            <button
              type="button"
              onClick={() => onRepeat(y.slot)}
              disabled={busySlot !== null}
              aria-label={`${SLOT_UK[y.slot]}: поставити «${y.name}», як учора`}
              className="flex max-w-64 flex-col items-start rounded-md bg-surface px-3.5 py-2.5 text-left shadow-card transition-[background-color,transform] duration-[var(--duration-micro)] hover:bg-accent-soft active:scale-[0.97] disabled:opacity-60"
            >
              <span className="text-label font-bold text-muted">{SLOT_UK[y.slot]}</span>
              <span className={`line-clamp-1 text-small font-bold ${busySlot === y.slot ? "animate-pulse" : ""}`}>{y.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
