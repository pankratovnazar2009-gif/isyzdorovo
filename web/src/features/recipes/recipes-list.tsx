"use client";

import { ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DishArt } from "@/components/dish-art/dish-art";
import { EmptyState } from "@/components/ui/state-views";
import { proteinSourceUk, SLOT_UK } from "@/lib/client/labels";
import { CUISINE_LABELS } from "@/features/profile/profile.constants";
import type { Cuisine } from "@/lib/domain/preferences";
import type { MealSlot, Recipe } from "@/lib/domain/schemas";
import { inTimeBucket, useRecipeFilter } from "./recipe-filter-store";
import { RecipeFilters } from "./recipe-filters";

export type RecipeCard = {
  id: string;
  name: string;
  meal: MealSlot[];
  timeMin: number | null;
  proteinSource: string;
  cuisine: Cuisine;
  lactoseFree: boolean;
  /** Назви інгредієнтів у нижньому регістрі — для пошуку «за продуктом». */
  searchText: string;
  art: Recipe["art"];
};

export function RecipesList({ recipes }: { recipes: RecipeCard[] }) {
  const { meal, search, time, cuisine, lactoseFreeOnly, reset } = useRecipeFilter();
  const q = search.trim().toLowerCase();
  const visible = recipes.filter(
    (r) =>
      (meal === "all" || r.meal.includes(meal)) &&
      inTimeBucket(r.timeMin, time) &&
      (cuisine === "all" || r.cuisine === cuisine) &&
      (!lactoseFreeOnly || r.lactoseFree) &&
      (q === "" || r.name.toLowerCase().includes(q) || r.searchText.includes(q)),
  );

  return (
    <div>
      <RecipeFilters />
      <p className="mt-6 text-small font-bold text-muted" aria-live="polite">
        Знайдено {visible.length}
      </p>
      {visible.length === 0 ? (
        <div className="mt-3">
          <EmptyState
            title="Нічого не знайшлося"
            text="Під цю комбінацію фільтрів рецептів немає."
            action={<Button variant="dark" onClick={reset}>Скинути фільтри</Button>}
          />
        </div>
      ) : (
        <ul className="mt-3 flex flex-col gap-2.5">
          {visible.map((r) => (
            <li key={r.id}>
              <Link
                href={`/recipes/${r.id}`}
                className="card group flex items-center gap-3 rounded-md p-3 transition-transform duration-[var(--duration-micro)] active:scale-[0.98]"
              >
                <DishArt art={r.art} seed={r.id} className="size-[72px] shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug decoration-accent decoration-[3px] underline-offset-4 group-hover:underline">
                    {r.name}
                  </span>
                  <span className="mt-1 block text-label text-muted">
                    {[CUISINE_LABELS[r.cuisine], ...r.meal.map((m) => SLOT_UK[m]), proteinSourceUk(r.proteinSource)].join(" · ")}
                    {r.timeMin ? (
                      <>
                        {" · "}
                        <Clock size={11} className="inline align-[-1px]" aria-hidden /> {r.timeMin} хв
                      </>
                    ) : null}
                  </span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-faint" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
