import { z } from "zod";
import type { PickView } from "@/lib/api/types";
import { pickMeals, PICK_MEALS } from "@/lib/domain/picker";
import { RECIPES } from "@/lib/domain/recipes";
import { isoDateSchema } from "@/lib/domain/schemas";
import { readDb } from "@/lib/server/db";
import { jsonError, requireReady } from "@/lib/server/http";
import { getOrCreatePlan, habitCounts, recentRecipeIds, toPlanView } from "@/lib/server/plans";

const querySchema = z.object({
  date: isoDateSchema,
  // "left" — те, що лишилось сьогодні; число — своя кількість
  kcal: z.union([z.literal("left"), z.coerce.number().int().min(100).max(3000)]),
  meals: z.coerce.number().pipe(z.union(PICK_MEALS.map((n) => z.literal(n)) as [z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>])),
  maxTime: z.coerce.number().int().min(0).max(240), // 0 — не важливо
  hour: z.coerce.number().int().min(0).max(23),
  shuffle: z.coerce.number().int().min(0).max(10_000).default(0),
});

export async function GET(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return jsonError(400, parsed.error.issues[0]?.message ?? "Некоректні параметри");
  const q = parsed.data;
  const { user, profile } = auth.state;

  const plan = toPlanView(await getOrCreatePlan(user, profile, q.date), profile);
  const remainingKcal = Math.max(0, plan.targetKcal - plan.eatenKcal);
  const budgetKcal = q.kcal === "left" ? remainingKcal : q.kcal;
  const db = await readDb();
  const recent = recentRecipeIds(db, user.id, q.date);
  for (const m of plan.meals) if (m.done) recent.add(m.recipeId);
  for (const e of plan.extras) if (e.recipeId) recent.add(e.recipeId);

  const groups = pickMeals({
    profile,
    recipes: RECIPES,
    budgetKcal,
    meals: q.meals,
    maxTimeMin: q.maxTime === 0 ? null : q.maxTime,
    startHour: q.hour,
    recentRecipeIds: recent,
    habits: habitCounts(db, user.id, q.date),
    seed: `${user.id}:${q.date}:pick:${q.shuffle}`,
  });

  const r1 = (x: number) => Math.round(x * 10) / 10;
  const view: PickView = {
    budgetKcal,
    remainingKcal,
    groups: groups.map((g) => ({
      hour: g.hour,
      slot: g.slot,
      kcal: g.kcal,
      options: g.options.map(({ recipe: r, portion }) => ({
        recipeId: r.id,
        name: r.name,
        portion,
        timeMin: r.time_min,
        proteinSource: r.protein_source,
        kcal: Math.round(r.per_serving.kcal * portion),
        protein_g: r1(r.per_serving.protein_g * portion),
        fat_g: r1(r.per_serving.fat_g * portion),
        carbs_g: r1(r.per_serving.carbs_g * portion),
      })),
    })),
  };
  return Response.json(view);
}
