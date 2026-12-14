import { swapBodySchema } from "@/lib/api/types";
import { isoDateSchema } from "@/lib/domain/schemas";
import { jsonError, parseBody, requireReady } from "@/lib/server/http";
import { swapMeal, planResponse } from "@/lib/server/plans";

export async function POST(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const body = await parseBody(req, swapBodySchema);
  if (!body.ok) return body.response;
  if (!isoDateSchema.safeParse(body.data.date).success) return jsonError(400, "Некоректна дата");
  const { user, profile } = auth.state;
  const plan = await swapMeal(user, profile, body.data.date, body.data.slot);
  return planResponse(plan, profile);
}
