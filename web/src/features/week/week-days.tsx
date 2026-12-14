"use client";

import { previousDate } from "@/lib/domain/dates";

const WEEKDAY = ["Нд", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

function dayLabel(date: string, today: string): { top: string; bottom: string } {
  const [y, m, d] = date.split("-").map(Number);
  const wd = WEEKDAY[new Date(y ?? 2000, (m ?? 1) - 1, d ?? 1).getDay()] ?? "";
  if (date === today) return { top: "Сьогодні", bottom: String(d) };
  if (previousDate(date, 1) === today) return { top: "Завтра", bottom: String(d) };
  return { top: wd, bottom: String(d) };
}

type Props = { dates: string[]; today: string; value: string; plannedCount: Record<string, number>; onChange: (date: string) => void };

/** Стрічка днів тижня: вибраний день — жовтий, крапка — у дні вже є з'їдене. */
export function WeekDays({ dates, today, value, plannedCount, onChange }: Props) {
  return (
    <div role="tablist" aria-label="День" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {dates.map((date) => {
        const on = date === value;
        const { top, bottom } = dayLabel(date, today);
        return (
          <button
            key={date}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(date)}
            className={`flex h-[68px] min-w-[60px] shrink-0 flex-col items-center justify-center rounded-md px-2 transition-[background-color,transform] duration-[var(--duration-micro)] active:scale-95 ${
              on ? "bg-accent text-on-accent" : "bg-surface shadow-card hover:bg-surface-2"
            }`}
          >
            <span className="text-label font-bold">{top}</span>
            <span className="num text-lead font-bold">{bottom}</span>
            <span className={`mt-0.5 size-1.5 rounded-full ${(plannedCount[date] ?? 0) > 0 ? "bg-ink" : "bg-transparent"}`} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
