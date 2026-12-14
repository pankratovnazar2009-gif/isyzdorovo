import type { PlanView } from "@/lib/api/types";
import { SLOT_UK } from "@/lib/client/labels";

const R = 40;
const C = 2 * Math.PI * R;

/** Жовтий банер дня: скільки прийомів їжі вже позначено і що далі. Без калорій — лише план і прогрес. */
export function DayBanner({ plan }: { plan: PlanView }) {
  const total = plan.meals.length;
  const done = plan.meals.filter((m) => m.done).length;
  const next = plan.meals.find((m) => !m.done);
  const share = total > 0 ? done / total : 0;

  return (
    <section aria-label="Прогрес дня" className="flex items-center justify-between gap-4 rounded-lg bg-accent p-5">
      <div className="min-w-0">
        <p className="text-small font-bold">{done === total ? "Сьогодні все з'їдено" : "З'їдено сьогодні"}</p>
        <p className="mt-1 flex items-baseline gap-1.5">
          <span className="num text-hero font-bold">{done}</span>
          <span className="font-bold">з {total} прийомів</span>
        </p>
        {next ? (
          <p className="mt-3 inline-flex max-w-full rounded-full bg-ink px-3 py-1 text-label font-bold text-on-ink">
            <span className="truncate">
              Далі: {SLOT_UK[next.slot].toLowerCase()} · {next.name}
            </span>
          </p>
        ) : (
          <p className="mt-3 text-small font-medium">Норму дня закрито за планом. Молодець!</p>
        )}
        {plan.extras.length > 0 ? <p className="mt-2 text-label font-semibold">+ поза меню: {plan.extras.length}</p> : null}
      </div>
      <div className="relative size-24 shrink-0" role="img" aria-label={`З'їдено ${done} з ${total} прийомів`}>
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={R} fill="none" stroke="var(--color-surface)" strokeOpacity="0.55" strokeWidth="12" />
          {share > 0 ? (
            <circle
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke="var(--color-ink)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${share * C} ${C}`}
              className="transition-[stroke-dasharray] duration-[var(--duration-layout)] ease-[var(--ease-out-expo)]"
            />
          ) : null}
        </svg>
        <span className="num absolute inset-0 flex items-center justify-center text-lead font-bold">
          {done}/{total}
        </span>
      </div>
    </section>
  );
}
