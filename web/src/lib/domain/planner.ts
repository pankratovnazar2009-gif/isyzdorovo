import { macroPenalty, macroTargets, slotShares, type MacroTargets } from "./nutrition";
import { hasDisliked } from "./preferences";
import type { MealSlot, PlannedMeal, Profile, Recipe } from "./schemas";

const PORTION_STEP = 0.25;
const PORTION_MIN = 0.5;
const PORTION_MAX = 2.5;
/** Скільки найкращих кандидатів на прийом беремо в перебір дня. */
const CANDIDATES_PER_SLOT = 12;
/** Скільки випадкових комбінацій дня порівнюємо — досить, щоб знайти збалансовану, і дешево. */
const DAY_SAMPLES = 160;

export type PlanContext = {
  profile: Profile;
  targetKcal: number;
  /** Ціль по білку на день — меню не повинно ні сильно недобирати, ні перебирати її. */
  targetProteinG: number;
  recipes: readonly Recipe[];
  /** Страви з останніх днів — їх намагаємося не повторювати. */
  recentRecipeIds: ReadonlySet<string>;
  /** Скільки разів людина їла страву за останній місяць: звичні страви пропонуємо частіше. */
  habits?: ReadonlyMap<string, number>;
  seed: string;
};

export type PlanResult = { meals: PlannedMeal[]; missingSlots: MealSlot[] };

/** Детермінований генератор випадкових чисел: однаковий seed → однакове меню. */
export function rng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

export function fitsProfile(r: Recipe, p: Profile): boolean {
  if (p.diet !== "any" && !r.diet.includes(p.diet)) return false;
  if (p.lactoseFree && !r.diet.includes("lactose_free")) return false;
  if (hasDisliked(r, p.dislikes)) return false;
  return !r.allergens.some((a) => p.excludeAllergens.includes(a));
}

export function portionFor(recipeKcal: number, slotKcal: number): number {
  const exact = slotKcal / recipeKcal;
  const stepped = Math.round(exact / PORTION_STEP) * PORTION_STEP;
  return Math.min(PORTION_MAX, Math.max(PORTION_MIN, stepped));
}

/** Бонус за вподобання: улюблена кухня і страви, які людина справді часто їсть. */
export function preferenceBonus(r: Recipe, p: Profile, habits?: ReadonlyMap<string, number>): number {
  let bonus = 0;
  if (p.cuisines.length > 0) bonus += p.cuisines.includes(r.cuisine) ? 0.25 : -0.1;
  const times = habits?.get(r.id) ?? 0;
  if (times > 0) bonus += Math.min(times, 6) * 0.05;
  return bonus;
}

type Candidate = { recipe: Recipe; portion: number; score: number };
type SlotPlan = { slot: MealSlot; share: number; candidates: Candidate[] };

const scaled = (r: Recipe, k: number) => ({
  kcal: r.per_serving.kcal * k,
  protein_g: r.per_serving.protein_g * k,
  fat_g: r.per_serving.fat_g * k,
});

function candidatesFor(slot: MealSlot, share: number, ctx: PlanContext, m: MacroTargets, exclude: ReadonlySet<string>): Candidate[] {
  const slotKcal = ctx.targetKcal * share;
  return ctx.recipes
    .filter((r) => r.meal.includes(slot) && fitsProfile(r, ctx.profile) && !exclude.has(r.id))
    .map((r) => {
      const portion = portionFor(r.per_serving.kcal, slotKcal);
      const kcalError = Math.abs(r.per_serving.kcal * portion - slotKcal) / slotKcal;
      const habitual = (ctx.habits?.get(r.id) ?? 0) >= 3;
      let score = kcalError * 2;
      // Не повторювати вчорашнє — окрім того, що людина сама їсть регулярно (вівсянка через день).
      if (ctx.recentRecipeIds.has(r.id)) score += habitual ? 0.15 : 0.5;
      if (r.meal[0] !== slot) score += 0.1; // основний прийом їжі страви — трохи пріоритетніший
      score += Math.abs(portion - 1) * 0.35; // не роздувати й не урізати страву без потреби
      score += macroPenalty(scaled(r, portion), m, share) * 0.35; // збалансована сама по собі
      score -= preferenceBonus(r, ctx.profile, ctx.habits);
      return { recipe: r, portion, score };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, CANDIDATES_PER_SLOT);
}

/** Оцінка цілого дня: сума оцінок страв + калорії й БЖВ дня + різноманіття джерел білка. */
function dayScore(picks: readonly Candidate[], ctx: PlanContext, m: MacroTargets): number {
  const t = { kcal: 0, protein_g: 0, fat_g: 0 };
  const sources = new Set<string>();
  let score = 0;
  for (const c of picks) {
    const s = scaled(c.recipe, c.portion);
    t.kcal += s.kcal;
    t.protein_g += s.protein_g;
    t.fat_g += s.fat_g;
    if (sources.has(c.recipe.protein_source)) score += 0.6;
    sources.add(c.recipe.protein_source);
    score += c.score;
  }
  score += (Math.abs(t.kcal - ctx.targetKcal) / ctx.targetKcal) * 4;
  return score + macroPenalty(t, m) * 1.5;
}

/** Обирає кандидатів так, щоб день загалом був збалансований. fixed — прийоми, які не змінюємо. */
function searchDay(slots: readonly SlotPlan[], fixed: readonly Candidate[], ctx: PlanContext, m: MacroTargets, random: () => number): Candidate[] | null {
  if (slots.some((s) => s.candidates.length === 0)) return null;
  let best: Candidate[] | null = null;
  let bestScore = Infinity;
  for (let i = 0; i < DAY_SAMPLES; i++) {
    const used = new Set(fixed.map((c) => c.recipe.id));
    const picks: Candidate[] = [];
    for (const s of slots) {
      const free = s.candidates.filter((c) => !used.has(c.recipe.id));
      // Перші ітерації — найкращі кандидати, далі — ширший випадковий пошук.
      const c = free[Math.floor(random() ** 1.4 * free.length)];
      if (!c) break;
      used.add(c.recipe.id);
      picks.push(c);
    }
    if (picks.length !== slots.length) continue;
    const score = dayScore([...fixed, ...picks], ctx, m);
    if (score < bestScore) {
      bestScore = score;
      best = picks;
    }
  }
  return best;
}

export function planDay(ctx: PlanContext): PlanResult {
  const m = macroTargets(ctx.profile);
  const all = slotShares(ctx.profile.mealsPerDay).map(({ slot, share }) => ({ slot, share, candidates: candidatesFor(slot, share, ctx, m, new Set()) }));
  const slots = all.filter((s) => s.candidates.length > 0);
  const missingSlots = all.filter((s) => s.candidates.length === 0).map((s) => s.slot);
  const picks = searchDay(slots, [], ctx, m, rng(ctx.seed)) ?? [];
  const meals = picks.map((c, i) => ({ slot: slots[i]?.slot ?? "lunch", recipeId: c.recipe.id, portion: c.portion, done: false }));
  return { meals, missingSlots };
}

/** Підбирає іншу страву для одного прийому, зважаючи на решту дня (щоб не перебрати білок чи жири). */
export function replaceMeal(ctx: PlanContext, current: readonly PlannedMeal[], slot: MealSlot): PlannedMeal | null {
  const share = slotShares(ctx.profile.mealsPerDay).find((s) => s.slot === slot)?.share;
  if (share === undefined) return null;
  const m = macroTargets(ctx.profile);
  const byId = new Map(ctx.recipes.map((r) => [r.id, r]));
  const fixed: Candidate[] = [];
  for (const meal of current) {
    const r = byId.get(meal.recipeId);
    if (r && meal.slot !== slot) fixed.push({ recipe: r, portion: meal.portion, score: 0 });
  }
  const exclude = new Set(current.map((x) => x.recipeId));
  const pick = searchDay([{ slot, share, candidates: candidatesFor(slot, share, ctx, m, exclude) }], fixed, ctx, m, rng(ctx.seed))?.[0];
  return pick ? { slot, recipeId: pick.recipe.id, portion: pick.portion, done: false } : null;
}

export type SlotOption = { recipe: Recipe; portion: number };

/**
 * Усі страви, які можна самому обрати в прийом їжі (планування наперед).
 * Порцію підганяємо під норму прийому; страви, які під норму не підходять навіть з урахуванням порції, відкидаємо.
 * Зверху — улюблені кухні, звичне і те, що краще за балансом.
 */
export function slotOptions(ctx: PlanContext, slot: MealSlot): SlotOption[] {
  const share = slotShares(ctx.profile.mealsPerDay).find((s) => s.slot === slot)?.share ?? 0.25;
  const slotKcal = ctx.targetKcal * share;
  const m = macroTargets(ctx.profile);
  return ctx.recipes
    .filter((r) => r.meal.includes(slot) && fitsProfile(r, ctx.profile))
    .map((r) => {
      const portion = portionFor(r.per_serving.kcal, slotKcal);
      const kcalErr = Math.abs(r.per_serving.kcal * portion - slotKcal) / slotKcal;
      const score = kcalErr * 2 + macroPenalty(scaled(r, portion), m, share) * 0.35 - preferenceBonus(r, ctx.profile, ctx.habits);
      return { recipe: r, portion, score, kcalErr };
    })
    .filter((o) => o.kcalErr <= 0.25)
    .sort((a, b) => a.score - b.score)
    .map(({ recipe, portion }) => ({ recipe, portion }));
}
