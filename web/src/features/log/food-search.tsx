"use client";

import { PenLine, Search } from "lucide-react";
import type { FoodOption } from "@/lib/api/types";

type Props = {
  value: string;
  onChange: (v: string) => void;
  active: boolean;
  pending: boolean;
  error: string | null;
  items: FoodOption[];
  onPick: (item: FoodOption) => void;
  onManual: () => void;
};

/** Пошук продукту за назвою в базі + вихід на повністю ручний запис. */
export function FoodSearch({ value, onChange, active, pending, error, items, onPick, onManual }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <label className="flex h-13 items-center gap-3 rounded-full bg-surface px-5 shadow-card focus-within:outline-[2.5px] focus-within:outline-offset-2 focus-within:outline-ink focus-within:outline-solid">
        <Search size={20} className="text-muted" aria-hidden />
        <span className="sr-only">Пошук продукту</span>
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Банан, гречка, йогурт…"
          className="w-full bg-transparent font-medium outline-none placeholder:text-faint"
        />
      </label>
      {error ? <p role="alert" className="text-small font-semibold text-danger">{error}</p> : null}
      {active && !pending && !error && items.length === 0 ? <p className="text-small text-muted">Нічого не знайшлося — впиши вручну.</p> : null}
      {pending && active ? <div className="skeleton h-16 rounded-md" aria-label="Шукаю" /> : null}
      {items.length > 0 ? (
        <ul className="flex flex-col gap-2" aria-live="polite">
          {items.map((i) => (
            <li key={i.key}>
              <button
                type="button"
                onClick={() => onPick(i)}
                className="card flex w-full items-center justify-between gap-3 rounded-md p-3.5 text-left transition-[background-color,transform] duration-[var(--duration-micro)] hover:bg-surface-2 active:scale-[0.98]"
              >
                <span className="min-w-0 truncate font-bold">{i.name}</span>
                <span className="shrink-0 text-small font-bold underline decoration-accent decoration-[3px] underline-offset-4">Обрати</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <button
        type="button"
        onClick={onManual}
        className="flex h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-dashed border-line-strong text-small font-bold transition-[border-color,transform] duration-[var(--duration-micro)] hover:border-ink active:scale-[0.98]"
      >
        <PenLine size={16} aria-hidden /> Вписати вручну
      </button>
    </div>
  );
}
