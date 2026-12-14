import { randomUUID } from "node:crypto";
import type { ExtraView, MealView, PlanView } from "@/lib/api/types";
import { previousDate } from "@/lib/domain/dates";
import { slotShares, targetKcal, targetProteinG, macroTargets } from "@/lib/domain/nutrition";
import { planDay, replaceMeal, type PlanContext, slotOptions } from "@/lib/domain/planner";
import { getRecipe, RECIPES } from "@/lib/domain/recipes";
import type { Db, DayPlan, ExtraMeal, MealSlot, Profile, User } from "@/lib/domain/schemas";
import { mutate, readDb } from "./db";

const RECENT_DAYS = 3;
const HABIT_DAYS = 30;

type NewExtra = ExtraMeal extends infer E ? (E extends ExtraMeal ? Omit<E, "id" | "at"> : never) : never;

/** Сьогоднішня дата у часовому поясі користувача (YYYY-MM-DD). */
export function dateInZone(timeZone: string, at: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
  } catch {
    return at.toISOString().slice(0, 10);
  }
}

/** Страви з останніх днів (план + з'їдене поза планом) — їх намагаємося не повторювати. */
export function recentRecipeIds(db: Db, userId: string, date: string): Set<string> {
  return new Set(
    db.plans
      .filter((p) => p.userId === userId && p.date < date)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, RECENT_DAYS)
      .flatMap((p) => [...p.meals.map((m) => m.recipeId), ...p.extras.flatMap((e) => (e.kind === "recipe" ? [e.recipeId] : []))]),
  );
}

/** Скільки разів людина справді їла кожну страву за останній місяць (з'їдене з меню + поза меню). */
export function habitCounts(db: Db, userId: string, date: string): Map<string, number> {
  const from = previousDate(date, HABIT_DAYS);
  const counts = new Map<string, number>();
  const add = (id: string) => counts.set(id, (counts.get(id) ?? 0) + 1);
  for (const p of db.plans) {
    if (p.userId !== userId || p.date >= date || p.date < from) continue;
    for (const m of p.meals) if (m.done) add(m.recipeId);
    for (const e of p.extras) if (e.kind === "recipe") add(e.recipeId);
  }
  return counts;
}

function context(db: Db, user: User, profile: Profile, date: string, seedSuffix: string): PlanContext {
  const recent = recentRecipeIds(db, user.id, date);
  return {
    profile,
    targetKcal: targetKcal(profile),
    targetProteinG: targetProteinG(profile),
    recipes: RECIPES,
    recentRecipeIds: recent,
    habits: habitCounts(db, user.id, date),
    seed: `${user.id}:${date}:${seedSuffix}`,
  };
}

/** Знаходить меню на дату або генерує нове всередині вже відкритої транзакції. */
/** 2 — баланс БЖВ (білок у межах 1,6–2 г/кг, жири 20–32%), кухні й звички. */
const PLANNER_VERSION = 2;

export function ensurePlan(db: Db, user: User, profile: Profile, date: string): DayPlan {
  const existing = db.plans.find((p) => p.userId === user.id && p.date === date);
  if (existing && existing.v >= PLANNER_VERSION) return existing;
  const ctx = context(db, user, profile, date, "0");
  if (existing) {
    // Меню від старого алгоритму: якщо з нього ще нічого не з'їдено — перескладаємо страви, записане поза меню лишається.
    if (!existing.meals.some((m) => m.done)) existing.meals = planDay(ctx).meals;
    existing.v = PLANNER_VERSION;
    return existing;
  }
  const plan: DayPlan = { userId: user.id, date, targetKcal: ctx.targetKcal, meals: planDay(ctx).meals, extras: [], swaps: 0, v: PLANNER_VERSION };
  db.plans.push(plan);
  return plan;
}

export function getOrCreatePlan(user: User, profile: Profile, date: string): Promise<DayPlan> {
  return mutate((db) => structuredClone(ensurePlan(db, user, profile, date)));
}

export function swapMeal(user: User, profile: Profile, date: string, slot: MealSlot): Promise<DayPlan> {
  return mutate((db) => {
    const plan = ensurePlan(db, user, profile, date);
    plan.swaps += 1;
    const next = replaceMeal(context(db, user, profile, date, `swap${plan.swaps}`), plan.meals, slot);
    if (next) plan.meals = plan.meals.map((m) => (m.slot === slot ? next : m));
    return structuredClone(plan);
  });
}

export function setMealDone(user: User, profile: Profile, date: string, slot: MealSlot, done: boolean): Promise<DayPlan> {
  return mutate((db) => {
    const plan = ensurePlan(db, user, profile, date);
    plan.meals = plan.meals.map((m) => (m.slot === slot ? { ...m, done } : m));
    return structuredClone(plan);
  });
}

export function addExtra(user: User, profile: Profile, date: string, entry: NewExtra): Promise<DayPlan> {
  return mutate((db) => {
    const plan = ensurePlan(db, user, profile, date);
    plan.extras.push({ ...entry, id: randomUUID().slice(0, 8), at: new Date().toISOString() });
    return structuredClone(plan);
  });
}

/** «Як учора»: ставить у прийом їжі ту саму страву й порцію, що була вчора. */
export function repeatYesterday(user: User, profile: Profile, date: string, slot: MealSlot): Promise<DayPlan> {
  return mutate((db) => {
    const plan = ensurePlan(db, user, profile, date);
    const prev = db.plans.find((p) => p.userId === user.id && p.date === previousDate(date, 1))?.meals.find((m) => m.slot === slot);
    if (prev) plan.meals = plan.meals.map((m) => (m.slot === slot ? { ...prev, done: false } : m));
    return structuredClone(plan);
  });
}

export function removeExtra(user: User, profile: Profile, date: string, id: string): Promise<DayPlan> {
  return mutate((db) => {
    const plan = ensurePlan(db, user, profile, date);
    plan.extras = plan.extras.filter((e) => e.id !== id);
    return structuredClone(plan);
  });
}

const r1 = (x: number) => Math.round(x * 10) / 10;

export function extraView(e: ExtraMeal): ExtraView | null {
  if (e.kind === "recipe") {
    const r = getRecipe(e.recipeId);
    if (!r) return null;
    const ps = r.per_serving;
    return { id: e.id, kind: "recipe", source: "recipe", recipeId: r.id, name: r.name, portion: e.portion, grams: null, kcal: Math.round(ps.kcal * e.portion), protein_g: r1(ps.protein_g * e.portion), fat_g: r1(ps.fat_g * e.portion), carbs_g: r1(ps.carbs_g * e.portion) };
  }
  // Без ваги чи складу внесок у калорії невідомий — рахуємо 0 (на екрані КБЖВ не показуємо).
  const k = (e.grams ?? 0) / 100;
  const p = e.per100 ?? { kcal: 0, protein_g: 0, fat_g: 0, carbs_g: 0 };
  return { id: e.id, kind: "food", source: e.source, recipeId: null, name: e.name, portion: null, grams: e.grams ?? null, kcal: Math.round(p.kcal * k), protein_g: r1(p.protein_g * k), fat_g: r1(p.fat_g * k), carbs_g: r1(p.carbs_g * k) };
}

/** toPlanView: yesterday — меню вчорашнього дня, щоб запропонувати «як учора». */
export function toPlanView(plan: DayPlan, profile: Profile, yesterday?: DayPlan): PlanView {
  const meals: MealView[] = [];
  for (const m of plan.meals) {
    const r = getRecipe(m.recipeId);
    if (!r) continue; // рецепт видалили з бази — просто не показуємо
    const ps = r.per_serving;
    meals.push({
      slot: m.slot,
      recipeId: r.id,
      name: r.name,
      portion: m.portion,
      done: m.done,
      timeMin: r.time_min,
      proteinSource: r.protein_source,
      kcal: Math.round(ps.kcal * m.portion),
      protein_g: r1(ps.protein_g * m.portion),
      fat_g: r1(ps.fat_g * m.portion),
      carbs_g: r1(ps.carbs_g * m.portion),
    });
  }
  const extras = plan.extras.map(extraView).filter((e): e is ExtraView => e !== null);
  type K = "kcal" | "protein_g" | "fat_g" | "carbs_g";
  const sum = (k: K) => r1(meals.reduce((a, m) => a + m[k], 0));
  const eatenItems = [...meals.filter((m) => m.done), ...extras];
  const eaten = (k: K) => r1(eatenItems.reduce((a, m) => a + m[k], 0));
  const byToday = new Map(plan.meals.map((m) => [m.slot, m.recipeId]));
  const yesterdayMeals = (yesterday?.meals ?? [])
    .filter((m) => byToday.has(m.slot) && byToday.get(m.slot) !== m.recipeId)
    .flatMap((m) => {
      const r = getRecipe(m.recipeId);
      return r ? [{ slot: m.slot, recipeId: r.id, name: r.name }] : [];
    });
  const present = new Set(meals.map((m) => m.slot));
  return {
    date: plan.date,
    targetKcal: plan.targetKcal,
    targetProteinG: targetProteinG(profile),
    macroRange: macroTargets(profile),
    meals,
    missingSlots: slotShares(profile.mealsPerDay).map((s) => s.slot).filter((s) => !present.has(s)),
    totals: { kcal: Math.round(sum("kcal")), protein_g: sum("protein_g"), fat_g: sum("fat_g"), carbs_g: sum("carbs_g") },
    extras,
    eaten: { kcal: Math.round(eaten("kcal")), protein_g: eaten("protein_g"), fat_g: eaten("fat_g"), carbs_g: eaten("carbs_g") },
    eatenKcal: Math.round(eaten("kcal")),
    yesterday: yesterdayMeals,
    needsTastes: profile.cuisines.length === 0 && profile.dislikes.length === 0,
  };
}

/** Після зміни профілю сьогоднішнє й майбутні меню перегенеровуються. */
export function dropPlansFrom(db: Db, userId: string, fromDate: string): void {
  db.plans = db.plans.filter((p) => p.userId !== userId || p.date < fromDate);
}

/** Подання меню для клієнта разом із вчорашнім днем (для «Як учора»). */
export async function planResponse(plan: DayPlan, profile: Profile): Promise<Response> {
  const db = await readDb();
  const yesterday = db.plans.find((p) => p.userId === plan.userId && p.date === previousDate(plan.date, 1));
  return Response.json(toPlanView(plan, profile, yesterday));
}

export const WEEK_DAYS = 7;

/** Дата YYYY-MM-DD на n днів пізніше. */
export function nextDate(isoDate: string, days: number): string {
  return previousDate(isoDate, -days);
}

/** Меню на тиждень уперед: створює відсутні дні, щоб людина могла переглянути й змінити їх заздалегідь. */
export function getWeek(user: User, profile: Profile, from: string): Promise<DayPlan[]> {
  return mutate((db) => Array.from({ length: WEEK_DAYS }, (_, i) => structuredClone(ensurePlan(db, user, profile, nextDate(from, i)))));
}

/** Страви, які можна обрати в цей прийом їжі, з порцією під норму. */
export async function mealOptions(user: User, profile: Profile, date: string, slot: MealSlot) {
  const db = await readDb();
  return slotOptions(context(db, user, profile, date, "options"), slot);
}

/** Людина сама обрала страву на цей прийом (наперед чи сьогодні). Порцію рахуємо під норму. */
export function setMealRecipe(user: User, profile: Profile, date: string, slot: MealSlot, recipeId: string): Promise<DayPlan | null> {
  return mutate((db) => {
    const plan = ensurePlan(db, user, profile, date);
    const option = slotOptions(context(db, user, profile, date, "set"), slot).find((o) => o.recipe.id === recipeId);
    if (!option) return null;
    const meal = { slot, recipeId, portion: option.portion, done: false };
    plan.meals = plan.meals.some((m) => m.slot === slot) ? plan.meals.map((m) => (m.slot === slot ? meal : m)) : [...plan.meals, meal];
    return structuredClone(plan);
  });
}
