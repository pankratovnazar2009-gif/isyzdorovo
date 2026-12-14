import { Check, Clock, ListChecks, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DishArt } from "@/components/dish-art/dish-art";
import type { MealView } from "@/lib/api/types";
import { fmtPortion, proteinSourceUk, SLOT_UK } from "@/lib/client/labels";
import { stagger } from "@/lib/client/stagger";
import type { Recipe } from "@/lib/domain/schemas";

type Props = {
  date: string;
  meal: MealView;
  art: Recipe["art"];
  index: number;
  busy: boolean;
  swapping: boolean;
  onSwap: () => void;
  onToggleDone: () => void;
};

const CHIP = "rounded-full bg-surface-2 px-2.5 py-1 text-label font-semibold";

export function MealRow({ date, meal, art, index, busy, swapping, onSwap, onToggleDone }: Props) {
  const recipeHref = `/recipes/${meal.recipeId}?x=${meal.portion}`;
  return (
    <li
      id={`meal-${meal.slot}`}
      className={`reveal card scroll-mt-5 p-4 transition-opacity duration-[var(--duration-base)] ${swapping ? "opacity-50" : ""}`}
      style={stagger(index + 4)}
      aria-busy={swapping || undefined}
    >
      <div className="flex items-center gap-3">
        <DishArt art={art} seed={meal.recipeId} className={`size-14 shrink-0 transition-opacity duration-[var(--duration-base)] ${meal.done ? "opacity-60" : ""}`} />
        <div className="min-w-0 flex-1">
          <p className="font-bold">{SLOT_UK[meal.slot]}</p>
          {meal.timeMin ? (
            <p className="flex items-center gap-1 text-small text-muted">
              <Clock size={13} aria-hidden /> {meal.timeMin} хв
            </p>
          ) : null}
        </div>
        {meal.portion !== 1 ? (
          <p className="rounded-full bg-accent-soft px-3 py-1.5 text-small font-bold" title="Скільки порцій рецепта з'їсти саме тобі">
            {fmtPortion(meal.portion)} порції
          </p>
        ) : null}
      </div>

      <Link
        href={recipeHref}
        className={`mt-3.5 block font-heading text-lead font-semibold decoration-accent decoration-[3px] underline-offset-4 transition-colors duration-[var(--duration-micro)] hover:underline ${
          meal.done ? "text-muted" : "text-text"
        }`}
      >
        {meal.name}
      </Link>

      <ul className="mt-3 flex flex-wrap gap-1.5">
        <li className={CHIP}>{proteinSourceUk(meal.proteinSource)}</li>
      </ul>

      <div className="mt-4 flex gap-2">
        <Button
          variant={meal.done ? "primary" : "dark"}
          className="flex-1 whitespace-nowrap"
          onClick={onToggleDone}
          disabled={busy}
          aria-pressed={meal.done}
        >
          <Check size={17} strokeWidth={2.6} aria-hidden />
          {meal.done ? "З'їдено" : "Позначити з'їденим"}
        </Button>
        {meal.done ? null : (
          <Link
            href={`/week/choose?date=${date}&slot=${meal.slot}&from=today`}
            aria-label="Обрати страву самому"
            title="Обрати страву самому"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-line-strong bg-surface transition-[border-color,transform] duration-[var(--duration-micro)] hover:border-ink active:scale-[0.97]"
          >
            <ListChecks size={18} aria-hidden />
          </Link>
        )}
        <Button
          variant="outline"
          size="icon"
          onClick={onSwap}
          disabled={busy || meal.done}
          aria-label="Інша страва"
          title="Інша страва"
        >
          <RefreshCw size={18} aria-hidden className={swapping ? "animate-spin motion-reduce:animate-none" : ""} />
        </Button>
      </div>
    </li>
  );
}
