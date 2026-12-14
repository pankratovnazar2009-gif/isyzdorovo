"use client";

import { ErrorState } from "@/components/ui/state-views";
import { fmtDayLabel } from "@/lib/client/labels";
import type { Recipe } from "@/lib/domain/schemas";
import { useState } from "react";
import { useWeek } from "./use-week";
import { WeekDays } from "./week-days";
import { WeekMeal } from "./week-meal";

/** «Тиждень»: план на 7 днів наперед. Обираєш страви заздалегідь — у сам день лише позначаєш з'їдене. */
export function WeekView({ arts, initialDate }: { arts: Record<string, Recipe["art"]>; initialDate: string | null }) {
  const { query, today, swap, swappingKey, swapError } = useWeek();
  const [picked, setPicked] = useState<string | null>(initialDate);

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true" aria-label="Складаємо тиждень">
        <div className="skeleton h-[68px] rounded-md" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-[136px] rounded-md" />
        ))}
      </div>
    );
  }
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  const days = query.data.days;
  const day = days.find((d) => d.date === picked) ?? days[0];
  if (!day) return null;
  const doneCount = Object.fromEntries(days.map((d) => [d.date, d.meals.filter((m) => m.done).length]));

  return (
    <div className="flex flex-col gap-4">
      <WeekDays dates={days.map((d) => d.date)} today={today} value={day.date} plannedCount={doneCount} onChange={setPicked} />
      <h2 className="font-heading text-title font-bold first-letter:uppercase">{fmtDayLabel(day.date)}</h2>
      {swapError ? (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-small font-semibold text-danger">
          {swapError}
        </p>
      ) : null}
      {day.meals.length === 0 ? (
        <p className="text-small text-muted">Під твої обмеження страв не знайшлося — пом&apos;якш їх у профілі.</p>
      ) : (
        <ol className="flex flex-col gap-3" role="tabpanel">
          {day.meals.map((m) => (
            <WeekMeal
              key={`${day.date}-${m.slot}-${m.recipeId}`}
              date={day.date}
              meal={m}
              art={arts[m.recipeId]}
              swapping={swappingKey === `${day.date}:${m.slot}`}
              busy={swappingKey !== null}
              onSwap={() => swap(day.date, m.slot)}
            />
          ))}
        </ol>
      )}
      <p className="text-small text-muted">
        {day.date === today
          ? "Позначити з'їдене чи записати інше — на екрані «Сьогодні»."
          : "У цей день просто відкрий «Сьогодні» — меню вже буде там, лишиться позначити з'їдене."}
      </p>
    </div>
  );
}
