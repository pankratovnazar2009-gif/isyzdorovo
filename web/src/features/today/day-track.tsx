import { Check } from "lucide-react";
import type { PlanView } from "@/lib/api/types";
import { SLOT_UK } from "@/lib/client/labels";
import { SLOT_ICON } from "@/lib/client/slot-icons";

/**
 * «Трекер дня» — як відстеження замовлення: кожен прийом їжі — етап.
 * З'їдене — жовтий кружок з галочкою, наступний — темний, решта — сірі. Етап веде до картки страви.
 */
export function DayTrack({ plan }: { plan: PlanView }) {
  const doneCount = plan.meals.filter((m) => m.done).length;
  const nextIndex = plan.meals.findIndex((m) => !m.done);

  return (
    <section aria-labelledby="track-title" className="card p-5">
      <div className="flex items-center justify-between">
        <h2 id="track-title" className="font-heading font-semibold">Твій день</h2>
        <span className="rounded-full bg-surface-2 px-2.5 py-1 text-label font-bold">
          {doneCount} з {plan.meals.length}
        </span>
      </div>
      <ol className="mt-5 grid" style={{ gridTemplateColumns: `repeat(${plan.meals.length}, minmax(0, 1fr))` }}>
        {plan.meals.map((m, i) => {
          const Icon = SLOT_ICON[m.slot];
          const isNext = i === nextIndex;
          const prevDone = i > 0 && plan.meals[i - 1]?.done === true;
          return (
            <li key={m.slot} className="relative flex flex-col items-center text-center">
              {i > 0 ? (
                <span
                  style={{ left: "calc(-50% + 26px)", right: "calc(50% + 26px)" }}
                  className={`absolute top-[18px] h-1 rounded-full transition-colors duration-[var(--duration-layout)] ${
                    prevDone ? "bg-accent" : "bg-line"
                  }`}
                  aria-hidden
                />
              ) : null}
              <a
                href={`#meal-${m.slot}`}
                className={`relative z-[1] flex size-10 items-center justify-center rounded-full transition-[background-color,transform] duration-[var(--duration-base)] ease-[var(--ease-spring)] hover:scale-110 active:scale-95 ${
                  m.done ? "bg-accent text-on-accent" : isNext ? "bg-ink text-accent" : "bg-surface-2 text-muted"
                }`}
              >
                {m.done ? <Check size={18} strokeWidth={3} aria-hidden /> : <Icon size={18} aria-hidden />}
                <span className="sr-only">
                  {SLOT_UK[m.slot]}: {m.done ? "з'їдено" : isNext ? "далі" : "заплановано"}
                </span>
              </a>
              <span className={`mt-2 text-label font-bold ${m.done || isNext ? "text-text" : "text-muted"}`}>{SLOT_UK[m.slot]}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
