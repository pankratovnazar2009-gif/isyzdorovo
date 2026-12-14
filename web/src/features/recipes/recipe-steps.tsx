/** Кроки приготування: жовті номери, з'єднані лінією, — як «як це працює». */
export function RecipeSteps({ steps }: { steps: string[] }) {
  return (
    <section aria-labelledby="steps" className="card p-5">
      <h2 id="steps" className="font-heading text-lead font-semibold">Приготування</h2>
      <ol className="mt-4">
        {steps.map((s, i) => (
          <li key={i} className="relative grid grid-cols-[2.25rem_1fr] gap-3 pb-5 last:pb-0">
            {i < steps.length - 1 ? (
              <span className="absolute top-9 bottom-0 left-[17px] w-0.5 rounded-full bg-accent-soft" aria-hidden />
            ) : null}
            <span className="relative flex size-9 items-center justify-center rounded-full bg-accent text-small font-bold">{i + 1}</span>
            <p className="pt-1.5 leading-relaxed">{s}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
