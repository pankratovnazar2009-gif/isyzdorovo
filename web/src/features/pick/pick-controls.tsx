"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PICK_MEALS, type PickMealsCount } from "@/lib/domain/picker";
import { usePickStore, TIME_OPTIONS, type TimeOption } from "./pick-store";
import { Segmented } from "./segmented";

const fmtHour = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Налаштування підбору: кількість прийомів, коли перший, час на готування. Порції рахуються з решти денної норми. */
export function PickControls({ hour }: { hour: number }) {
  const s = usePickStore();
  const schedule = Array.from({ length: s.meals }, (_, i) => fmtHour((hour + i * 3) % 24)).join(" · ");

  return (
    <section aria-label="Налаштування підбору" className="card flex flex-col gap-5 p-5">
      <div>
        <Segmented<PickMealsCount>
          legend="Скільки ще прийомів їжі"
          value={s.meals}
          onChange={(meals) => s.set({ meals })}
          options={PICK_MEALS.map((n) => ({ value: n, label: String(n) }))}
        />
        <div className="mt-2 flex items-center justify-between gap-2 text-small">
          <p className="text-muted">
            О <span className="num font-bold whitespace-nowrap text-text">{schedule}</span>
          </p>
          <div className="flex items-center gap-1" role="group" aria-label="Коли перший прийом">
            <Button variant="ghost" size="icon" className="size-9" aria-label="На годину раніше" onClick={() => s.set({ startHour: (hour + 23) % 24 })}>
              <Minus size={16} aria-hidden />
            </Button>
            <Button variant="ghost" size="icon" className="size-9" aria-label="На годину пізніше" onClick={() => s.set({ startHour: (hour + 1) % 24 })}>
              <Plus size={16} aria-hidden />
            </Button>
          </div>
        </div>
      </div>

      <Segmented<TimeOption>
        legend="Скільки є часу на готування"
        value={s.maxTime}
        onChange={(maxTime) => s.set({ maxTime })}
        options={TIME_OPTIONS.map((t) => ({ value: t, label: t === 0 ? "Байдуже" : `${t} хв` }))}
      />
    </section>
  );
}
