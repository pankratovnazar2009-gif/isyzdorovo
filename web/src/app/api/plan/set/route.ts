import { setMealBodySchema } from "@/lib/api/types";
import { isoDateSchema } from "@/lib/domain/schemas";
import { jsonError, parseBody, requireReady } from "@/lib/server/http";
import { planResponse, setMealRecipe } from "@/lib/server/plans";

/** Поставити обрану страву в прийом їжі будь-якого дня (сьогодні чи наперед). */
export async function POST(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const body = await parseBody(req, setMealBodySchema);
  if (!body.ok) return body.response;
  if (!isoDateSchema.safeParse(body.data.date).success) return jsonError(400, "Некоректна дата");
  const { user, profile } = auth.state;
  const plan = await setMealRecipe(user, profile, body.data.date, body.data.slot, body.data.recipeId);
  if (!plan) return jsonError(422, "Ця страва не підходить під твої обмеження");
  return planResponse(plan, profile);
}
