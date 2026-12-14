import { isoDateSchema } from "@/lib/domain/schemas";
import { jsonError, requireReady } from "@/lib/server/http";
import { getOrCreatePlan, planResponse } from "@/lib/server/plans";

export async function GET(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const date = isoDateSchema.safeParse(new URL(req.url).searchParams.get("date"));
  if (!date.success) return jsonError(400, "Потрібна дата у форматі YYYY-MM-DD");
  const { user, profile } = auth.state;
  const plan = await getOrCreatePlan(user, profile, date.data);
  return planResponse(plan, profile);
}
