import type { Recipe } from "@/lib/domain/schemas";

type Props = { ingredients: Recipe["ingredients"]; servings: number; portion: number };

/** Інгредієнти на ОДНУ порцію користувача (з урахуванням множника), сирою вагою. */
export function RecipeIngredients({ ingredients, servings, portion }: Props) {
  const factor = portion / servings;
  const weighed = ingredients.filter((i) => !i.to_taste);
  const toTaste = ingredients.filter((i) => i.to_taste);

  return (
    <section aria-labelledby="ingredients" className="card p-5">
      <h2 id="ingredients" className="font-heading text-lead font-semibold">Інгредієнти</h2>
      <p className="mt-1 text-small text-muted">Вага сирих продуктів</p>
      {servings > 1 ? (
        <p className="mt-2 text-small text-muted">
          Рецепт розрахований на {servings} порції — нижче кількість на одну твою. Зручно готувати одразу на кілька днів.
        </p>
      ) : null}
      <ul className="mt-3">
        {weighed.map((i) => {
          const g = Math.round((i.g ?? 0) * factor);
          const pieces = i.pieces !== undefined ? Math.round(i.pieces * factor * 2) / 2 : null;
          return (
            <li key={i.id} className="flex items-baseline justify-between gap-4 border-b border-dashed border-line py-3 last:border-b-0">
              <span className="font-medium">{i.name}</span>
              <span className="shrink-0 text-small text-muted">
                <span className="rounded-full bg-accent-soft px-2 py-0.5 font-bold text-text">{g} г</span>
                {pieces !== null && pieces >= 0.5 ? ` ≈ ${String(pieces).replace(".", ",")} шт.` : ""}
              </span>
            </li>
          );
        })}
      </ul>
      {toTaste.length > 0 ? (
        <p className="mt-1 rounded-md bg-surface-2 px-3 py-2.5 text-small text-muted">
          За смаком: {toTaste.map((i) => i.name.toLowerCase()).join(", ")}.
        </p>
      ) : null}
    </section>
  );
}
