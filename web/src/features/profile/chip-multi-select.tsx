"use client";

import { Check, X } from "lucide-react";

type Props<V extends string> = {
  legend: string;
  hint?: string;
  options: readonly V[];
  labels: Record<V, string>;
  value: readonly V[];
  onChange: (v: V[]) => void;
  /** «exclude» — вибране виключається (чорні чіпи з хрестиком), «include» — вибране улюблене (жовті з галочкою). */
  tone?: "include" | "exclude";
};

/** Мультивибір чіпами на нативних чекбоксах: Tab і пробіл працюють без додаткового коду. */
export function ChipMultiSelect<V extends string>({ legend, hint, options, labels, value, onChange, tone = "exclude" }: Props<V>) {
  const toggle = (v: V) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const onCls = tone === "exclude" ? "border-ink bg-ink text-on-ink" : "border-accent bg-accent text-on-accent";
  const Icon = tone === "exclude" ? X : Check;
  return (
    <fieldset>
      <legend className="text-small font-bold">{legend}</legend>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          return (
            <label
              key={o}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] px-3.5 py-2 text-small font-semibold transition-[background-color,border-color,transform] duration-[var(--duration-micro)] active:scale-95 has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink has-[:focus-visible]:outline-solid ${
                on ? onCls : "border-line bg-surface text-text hover:border-line-strong"
              }`}
            >
              <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(o)} />
              {on ? <Icon size={14} strokeWidth={3} aria-hidden /> : null}
              {labels[o]}
            </label>
          );
        })}
      </div>
      {hint ? <p className="mt-2 text-small text-muted">{hint}</p> : null}
    </fieldset>
  );
}
