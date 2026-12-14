"use client";

import { Check } from "lucide-react";
import { useId } from "react";
import type { Option } from "./profile.constants";

type Props<V extends string | number> = {
  legend: string;
  options: Option<V>[];
  value: V | undefined;
  onChange: (value: V) => void;
  error?: string;
  columns?: 1 | 2;
};

/** Набір радіокнопок у вигляді плиток — нативні input[type=radio], тож клавіатура працює сама. */
export function ChoiceGroup<V extends string | number>({ legend, options, value, onChange, error, columns = 1 }: Props<V>) {
  const name = useId();
  const errorId = `${name}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined} aria-invalid={error ? true : undefined}>
      <legend className="text-small font-bold">{legend}</legend>
      <div className={`mt-2.5 grid gap-2 ${columns === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={String(o.value)}
              className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-md border-[1.5px] px-4 py-2.5 transition-[background-color,border-color,transform] duration-[var(--duration-micro)] active:scale-[0.98] has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink has-[:focus-visible]:outline-solid ${
                checked ? "border-accent bg-accent" : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              <input type="radio" name={name} className="sr-only" checked={checked} onChange={() => onChange(o.value)} />
              <span className="flex flex-col">
                <span className="font-bold">{o.label}</span>
                {o.hint ? <span className={`text-small ${checked ? "text-on-accent/80" : "text-muted"}`}>{o.hint}</span> : null}
              </span>
              {columns === 1 ? (
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                    checked ? "border-ink bg-ink text-accent" : "border-line-strong"
                  }`}
                  aria-hidden
                >
                  {checked ? <Check size={12} strokeWidth={3.5} /> : null}
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-2 text-small font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
