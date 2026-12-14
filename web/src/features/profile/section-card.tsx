import type { ReactNode } from "react";

/** Крок анкети: біла картка з жовтим номером кроку — як «як це працює» в застосунках доставки. */
export function SectionCard({ step, id, title, children }: { step: number; id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="card flex flex-col gap-6 p-5">
      <h2 id={id} className="flex items-center gap-3 font-heading text-lead font-semibold">
        <span className="flex size-8 items-center justify-center rounded-full bg-accent text-small font-bold" aria-hidden>
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
