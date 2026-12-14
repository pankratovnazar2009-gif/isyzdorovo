import { Check, ListChecks, RefreshCw } from "lucide-react";
import Link from "next/link";
import { DishArt } from "@/components/dish-art/dish-art";
import { Button } from "@/components/ui/button";
import type { MealView } from "@/lib/api/types";
import { fmtPortion, SLOT_UK } from "@/lib/client/labels";
import type { Recipe } from "@/lib/domain/schemas";

type Props = { date: string; meal: MealView; art: Recipe["art"]; swapping: boolean; busy: boolean; onSwap: () => void };

/** Прийом їжі в плані на день: страва, порція і дві дії — обрати самому або випадкова інша. */
export function WeekMeal({ date, meal, art, swapping, busy, onSwap }: Props) {
  return (
    <li className={`card flex flex-col gap-3 p-4 transition-opacity duration-[var(--duration-base)] ${swapping ? "opacity-50" : ""}`} aria-busy={swapping || undefined}>
      <div className="flex items-center gap-3">
        <DishArt art={art} seed={meal.recipeId} className="size-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-label font-bold text-muted">
            {SLOT_UK[meal.slot]}
            {meal.done ? (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-accent px-1.5 text-on-accent">
                <Check size={11} strokeWidth={3} aria-hidden /> з&apos;їдено
              </span>
            ) : null}
          </p>
          <Link href={`/recipes/${meal.recipeId}?x=${meal.portion}`} className="block font-bold leading-snug decoration-accent decoration-[3px] underline-offset-4 hover:underline">
            {meal.name}
          </Link>
          {meal.portion !== 1 ? <p className="text-label text-muted">{fmtPortion(meal.portion)} порції</p> : null}
        </div>
      </div>
      {meal.done ? null : (
        <div className="flex gap-2">
          <Link
            href={`/week/choose?date=${date}&slot=${meal.slot}`}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-ink text-small font-bold text-on-ink transition-[background-color,transform] duration-[var(--duration-micro)] hover:bg-ink-hover active:scale-[0.97]"
          >
            <ListChecks size={17} aria-hidden /> Обрати страву
          </Link>
          <Button variant="outline" size="icon" onClick={onSwap} disabled={busy} aria-label="Випадкова інша страва" title="Випадкова інша страва">
            <RefreshCw size={18} aria-hidden className={swapping ? "animate-spin motion-reduce:animate-none" : ""} />
          </Button>
        </div>
      )}
    </li>
  );
}
