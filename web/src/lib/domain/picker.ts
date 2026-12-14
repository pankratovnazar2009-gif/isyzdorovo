import { macroPenalty, macroTargets, targetKcal } from "./nutrition";
import { fitsProfile, portionFor, preferenceBonus, rng } from "./planner";
import type { MealSlot, Profile, Recipe } from "./schemas";

/**
 * «Підібрати»: ділить калорії, що лишились (або задані), на кілька прийомів їжі
 * і для кожного пропонує кілька страв з підігнаною порцією.
 * Приклад: 1000 ккал і 2 прийоми о 17:00 → ~550 ккал зараз і ~450 ккал близько 20:00.
 */

export const PICK_MEALS = [1, 2, 3] as const;
export type PickMealsCount = (typeof PICK_MEALS)[number];

/** Частки калорій: перший прийом трохи більший, останній — легший. */
const SPLITS: Record<PickMealsCount, number[]> = { 1: [1], 2: [0.55, 0.45], 3: [0.4, 0.35, 0.25] };
const HOURS_BETWEEN_MEALS = 3;
const OPTIONS_PER_MEAL = 3;
const CANDIDATE_POOL = 9;
const MIN_MEAL_KCAL = 120;

export type PickInput = {
  profile: Profile;
  recipes: readonly Recipe[];
  budgetKcal: number;
  meals: PickMealsCount;
  /** Максимум хвилин на готування; null — не важливо. */
  maxTimeMin: number | null;
  /** Година першого прийому (0–23), за місцевим часом користувача. */
  startHour: number;
  recentRecipeIds: ReadonlySet<string>;
  /** Скільки разів людина їла страву за місяць — звичне пропонуємо охочіше. */
  habits?: ReadonlyMap<string, number>;
  seed: string;
};

export type PickOption = { recipe: Recipe; portion: number };
export type PickGroup = { hour: number; slot: MealSlot; kcal: number; options: PickOption[] };

export function slotForHour(hour: number): MealSlot {
  if (hour >= 5 && hour < 11) return "breakfast";
  if (hour >= 11 && hour < 16) return "lunch";
  if (hour >= 16 && hour < 21) return "dinner";
  return "snack";
}

/** Які типи страв доречні: обідні страви годяться на вечерю й навпаки, великий «перекус» — це вже вечеря. */
function allowedSlots(slot: MealSlot, kcal: number): MealSlot[] {
  if (slot === "breakfast") return kcal <= 250 ? ["breakfast", "snack"] : ["breakfast"];
  if (slot === "snack") return kcal > 350 ? ["snack", "dinner"] : ["snack"];
  const main: MealSlot[] = slot === "lunch" ? ["lunch", "dinner"] : ["dinner", "lunch"];
  return kcal <= 250 ? [...main, "snack"] : main;
}

export function pickMeals(input: PickInput): PickGroup[] {
  const shares = SPLITS[input.meals];
  const perMealMin = input.budgetKcal / input.meals;
  if (perMealMin < MIN_MEAL_KCAL) return [];

  const random = rng(input.seed);
  const macros = macroTargets(input.profile);
  const dayKcal = targetKcal(input.profile);
  const used = new Set<string>();
  const groups: PickGroup[] = [];

  shares.forEach((share, i) => {
    const hour = (input.startHour + i * HOURS_BETWEEN_MEALS) % 24;
    const slot = slotForHour(hour);
    const kcal = Math.round((input.budgetKcal * share) / 10) * 10;
    const slots = allowedSlots(slot, kcal);

    const pool = input.recipes
      .filter((r) => r.meal.some((m) => slots.includes(m)))
      .filter((r) => fitsProfile(r, input.profile) && !used.has(r.id))
      .filter((r) => input.maxTimeMin === null || (r.time_min ?? 999) <= input.maxTimeMin)
      .map((r) => {
        const portion = portionFor(r.per_serving.kcal, kcal);
        const err = Math.abs(r.per_serving.kcal * portion - kcal) / kcal;
        let score = err * 2 + Math.abs(portion - 1) * 0.5;
        if (!slots.includes(r.meal[0] ?? slot)) score += 0.15; // основний прийом страви — пріоритетніший
        if (input.recentRecipeIds.has(r.id)) score += 0.3;
        // БЖВ страви в межах норми для її частки дня — щоб не було 60 г білка й половини калорій з жиру.
        const k = portion;
        score += macroPenalty({ kcal: r.per_serving.kcal * k, protein_g: r.per_serving.protein_g * k, fat_g: r.per_serving.fat_g * k }, macros, kcal / dayKcal) * 0.4;
        score -= preferenceBonus(r, input.profile, input.habits);
        return { recipe: r, portion, score };
      })
      .sort((a, b) => a.score - b.score)
      .slice(0, CANDIDATE_POOL);

    // Випадково беремо кілька з найкращих — щоб «Інші варіанти» справді давали інші страви.
    const options: PickOption[] = [];
    const left = [...pool];
    // Варіанти в межах прийому — з різними джерелами білка (не дві печінки поруч), якщо є з чого обирати.
    while (options.length < OPTIONS_PER_MEAL && left.length > 0) {
      const sources = new Set(options.map((o) => o.recipe.protein_source));
      const fresh = left.filter((c) => !sources.has(c.recipe.protein_source));
      const from = fresh.length > 0 ? fresh : left;
      const chosen = from[Math.floor(random() ** 1.6 * from.length)];
      if (!chosen) break;
      left.splice(left.indexOf(chosen), 1);
      options.push({ recipe: chosen.recipe, portion: chosen.portion });
    }
    for (const o of options) used.add(o.recipe.id);
    groups.push({ hour, slot, kcal, options });
  });
  return groups;
}
