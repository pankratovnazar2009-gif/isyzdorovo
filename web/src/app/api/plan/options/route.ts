import { z } from "zod";
import { isoDateSchema, mealSlotSchema } from "@/lib/domain/schemas";
import { jsonError, requireReady } from "@/lib/server/http";
import { mealOptions } from "@/lib/server/plans";

const querySchema = z.object({ date: isoDateSchema, slot: mealSlotSchema });

/** Що можна поставити в цей прийом їжі: страви під обмеження людини з порцією під її норму. */
export async function GET(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return jsonError(400, "Некоректні параметри");
  const { user, profile } = auth.state;
  const options = await mealOptions(user, profile, parsed.data.date, parsed.data.slot);
  return Response.json({
    items: options.map(({ recipe: r, portion }) => ({ recipeId: r.id, name: r.name, portion, timeMin: r.time_min, cuisine: r.cuisine })),
  });
}
