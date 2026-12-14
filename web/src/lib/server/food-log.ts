import type { QuickItem, SuggestionsView } from "@/lib/api/types";
import { previousDate } from "@/lib/domain/dates";
import { slotForHour } from "@/lib/domain/picker";
import { getRecipe } from "@/lib/domain/recipes";
import type { Db, ExtraMeal, MealSlot, User } from "@/lib/domain/schemas";

const USUAL_DAYS = 30;
const USUAL_MIN_TIMES = 2;
const USUAL_LIMIT = 6;

type Eaten = { item: QuickItem; slot: MealSlot };

function hourIn(iso: string, timeZone: string): number {
  try {
    return Number(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(iso)));
  } catch {
    return new Date(iso).getUTCHours();
  }
}

function recipeItem(recipeId: string, portion: number): QuickItem | null {
  const r = getRecipe(recipeId);
  if (!r) return null;
  return { kind: "recipe", key: `r:${r.id}:${portion}`, recipeId: r.id, name: r.name, portion, kcal: Math.round(r.per_serving.kcal * portion), times: 1 };
}

function extraItem(e: ExtraMeal): QuickItem | null {
  if (e.kind === "recipe") return recipeItem(e.recipeId, e.portion);
  const food = { name: e.name, source: e.source, ...(e.grams ? { grams: e.grams } : {}), ...(e.per100 ? { per100: e.per100 } : {}), ...(e.barcode ? { barcode: e.barcode } : {}) };
  return { kind: "food", key: `f:${e.name.toLowerCase()}:${e.grams ?? ""}`, food, kcal: Math.round(((e.per100?.kcal ?? 0) * (e.grams ?? 0)) / 100), times: 1 };
}

/** Усе, що людина з'їла за день: позначене з меню + поза меню, з прийомом їжі. */
function eatenOn(db: Db, user: User, date: string, includePlanned: boolean): Eaten[] {
  const plan = db.plans.find((p) => p.userId === user.id && p.date === date);
  if (!plan) return [];
  const out: Eaten[] = [];
  for (const m of plan.meals) {
    if (!m.done && !includePlanned) continue;
    const item = recipeItem(m.recipeId, m.portion);
    if (item) out.push({ item, slot: m.slot });
  }
  for (const e of plan.extras) {
    const item = extraItem(e);
    if (item) out.push({ item, slot: slotForHour(hourIn(e.at, user.notify.timeZone)) });
  }
  return out;
}

/**
 * Підказки для швидкого запису: «вчора» і «звичне» — те, що людина їсть регулярно,
 * спершу для поточного прийому їжі (вівсянка через день зранку → зранку вона перша).
 */
export function suggestions(db: Db, user: User, date: string, hour: number): SuggestionsView {
  const y = previousDate(date, 1);
  const yEaten = eatenOn(db, user, y, false);
  const yesterday = (yEaten.length > 0 ? yEaten : eatenOn(db, user, y, true)).map((e) => e.item);

  const counts = new Map<string, { item: QuickItem; times: number; slots: Map<MealSlot, number> }>();
  for (let d = 1; d <= USUAL_DAYS; d++) {
    for (const { item, slot } of eatenOn(db, user, previousDate(date, d), false)) {
      const c = counts.get(item.key) ?? { item, times: 0, slots: new Map() };
      c.times += 1;
      c.slots.set(slot, (c.slots.get(slot) ?? 0) + 1);
      counts.set(item.key, c);
    }
  }
  const now = slotForHour(hour);
  const usual = [...counts.values()]
    .filter((c) => c.times >= USUAL_MIN_TIMES)
    .sort((a, b) => (b.slots.get(now) ?? 0) - (a.slots.get(now) ?? 0) || b.times - a.times)
    .slice(0, USUAL_LIMIT)
    .map((c) => ({ ...c.item, times: c.times }));
  return { yesterday, usual };
}
