"use client";

import { useId } from "react";

type Option<T extends string | number> = { value: T; label: string };

type Props<T extends string | number> = {
  legend: string;
  options: ReadonlyArray<Option<T>>;
  value: T;
  onChange: (value: T) => void;
};

/** Перемикач-«пігулки» на нативних radio: стрілки й Tab працюють з коробки. */
export function Segmented<T extends string | number>({ legend, options, value, onChange }: Props<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend className="label mb-2">{legend}</legend>
      <div className="flex gap-1 rounded-full bg-surface-2 p-1">
        {options.map((o) => (
          <label key={o.value} className="relative flex-1">
            <input
              type="radio"
              name={name}
              aria-label={o.label}
              className="peer sr-only"
              checked={o.value === value}
              onChange={() => onChange(o.value)}
            />
            <span className="flex h-10 cursor-pointer items-center justify-center rounded-full px-2 text-small font-bold whitespace-nowrap text-muted transition-[background-color,color,transform] duration-[var(--duration-micro)] peer-checked:bg-surface peer-checked:text-text peer-checked:shadow-card peer-focus-visible:outline-[2.5px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-focus-visible:outline-solid hover:text-text active:scale-95">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
