"use client";

import { Clock, MilkOff, Search } from "lucide-react";
import { CUISINE_LABELS } from "@/features/profile/profile.constants";
import { CUISINES } from "@/lib/domain/preferences";
import { SLOT_UK } from "@/lib/client/labels";
import { MEAL_SLOTS, type MealSlot } from "@/lib/domain/schemas";
import { TIME_BUCKETS, useRecipeFilter, type TimeBucket } from "./recipe-filter-store";

const TIME_UK: Record<TimeBucket, string> = { all: "Будь-який час", "15": "До 15 хв", "30": "До 30 хв", long: "Довше 30 хв" };
const ROW = "-mx-5 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const chip = (on: boolean) =>
  `flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-small font-bold transition-[background-color,transform] duration-[var(--duration-micro)] active:scale-95 ${
    on ? "bg-accent text-on-accent" : "bg-surface text-text shadow-card hover:bg-surface-2"
  }`;

/** Пошук за назвою + чіпи прийому їжі, часу, кухні й «без лактози». */
export function RecipeFilters() {
  const { meal, search, time, cuisine, lactoseFreeOnly, setMeal, setSearch, setTime, setCuisine, toggleLactoseFree } = useRecipeFilter();
  const tabs: Array<MealSlot | "all"> = ["all", ...MEAL_SLOTS];

  return (
    <div className="flex flex-col gap-3">
      <label className="flex h-13 items-center gap-3 rounded-full bg-surface px-5 shadow-card focus-within:outline-[2.5px] focus-within:outline-offset-2 focus-within:outline-ink focus-within:outline-solid">
        <Search size={20} className="text-muted" aria-hidden />
        <span className="sr-only">Пошук рецепта</span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Знайти страву або продукт…"
          className="w-full bg-transparent font-medium outline-none placeholder:text-faint"
        />
      </label>
      <div role="group" aria-label="Прийом їжі" className={ROW}>
        {tabs.map((t) => (
          <button key={t} type="button" aria-pressed={meal === t} onClick={() => setMeal(t)} className={chip(meal === t)}>
            {t === "all" ? "Усі" : SLOT_UK[t]}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Час на готування" className={`${ROW} -mt-1`}>
        {TIME_BUCKETS.map((t) => (
          <button key={t} type="button" aria-pressed={time === t} onClick={() => setTime(t)} className={chip(time === t)}>
            {t === "all" ? <Clock size={15} aria-hidden /> : null}
            {TIME_UK[t]}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Кухня" className={`${ROW} -mt-1`}>
        <button type="button" aria-pressed={cuisine === "all"} onClick={() => setCuisine("all")} className={chip(cuisine === "all")}>
          Усі кухні
        </button>
        {CUISINES.map((c) => (
          <button key={c} type="button" aria-pressed={cuisine === c} onClick={() => setCuisine(c)} className={chip(cuisine === c)}>
            {CUISINE_LABELS[c]}
          </button>
        ))}
        <button type="button" aria-pressed={lactoseFreeOnly} onClick={toggleLactoseFree} className={chip(lactoseFreeOnly)}>
          <MilkOff size={15} aria-hidden /> Без лактози
        </button>
      </div>
    </div>
  );
}
