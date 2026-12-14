import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { DishArt } from "@/components/dish-art/dish-art";
import { RecipeIngredients } from "@/features/recipes/recipe-ingredients";
import { RecipeSteps } from "@/features/recipes/recipe-steps";
import { fmtPortion, SLOT_UK } from "@/lib/client/labels";
import { stagger } from "@/lib/client/stagger";
import { getRecipe } from "@/lib/domain/recipes";

// Сторінка залежить від сесії/параметрів запиту — рендериться на кожен запит.
export const instant = false;

const portionSchema = z.coerce.number().min(0.25).max(3).catch(1);

export default async function RecipePage({ params, searchParams }: PageProps<"/recipes/[id]">) {
  const { id } = await params;
  const recipe = getRecipe(id);
  if (!recipe) notFound();
  const sp = await searchParams;
  // Куди повертатись: з «Підібрати» (from=pick), з меню дня (є множник порції x) або до списку.
  const back = sp.from === "pick" ? { href: "/pick", label: "Назад до підбору" } : sp.x !== undefined ? { href: "/today", label: "Назад до меню" } : { href: "/recipes", label: "Назад до рецептів" };
  const portion = portionSchema.parse(sp.x ?? 1);
  return (
    <article className="flex flex-col gap-4">
      <header className="reveal -mx-5 -mt-[max(env(safe-area-inset-top),20px)] rounded-b-xl bg-accent px-5 pt-[max(env(safe-area-inset-top),20px)] pb-6">
        <div className="flex items-center justify-between">
          <Link
            href={back.href}
            aria-label={back.label}
            className="flex size-11 items-center justify-center rounded-full bg-surface transition-transform duration-[var(--duration-micro)] hover:bg-surface-2 active:scale-90"
          >
            <ArrowLeft size={20} aria-hidden />
          </Link>
        </div>
        <DishArt art={recipe.art} seed={recipe.id} className="mx-auto -mt-6 size-44" />
        <p className="mt-3 flex flex-wrap gap-1.5">
          {recipe.meal.map((m) => (
            <span key={m} className="rounded-full bg-surface/70 px-2.5 py-1 text-label font-bold">
              {SLOT_UK[m]}
            </span>
          ))}
          {recipe.time_min ? (
            <span className="flex items-center gap-1 rounded-full bg-surface/70 px-2.5 py-1 text-label font-bold">
              <Clock size={12} aria-hidden /> {recipe.time_min} хв
            </span>
          ) : null}
        </p>
        <h1 className="mt-3 font-heading text-display font-bold">{recipe.name}</h1>
        <p className="mt-2 text-small font-medium">
          {portion !== 1 ? `Кількість уже розрахована під тебе: ${fmtPortion(portion)} від рецепта` : "Кількість на 1 порцію"}
        </p>
      </header>

      <div className="reveal" style={stagger(2)}>
        <RecipeIngredients ingredients={recipe.ingredients} servings={recipe.servings} portion={portion} />
      </div>
      <div className="reveal" style={stagger(3)}>
        <RecipeSteps steps={recipe.steps} />
      </div>
    </article>
  );
}
