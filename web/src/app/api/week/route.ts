import { z } from "zod";
import { isoDateSchema } from "@/lib/domain/schemas";
import { readDb } from "@/lib/server/db";
import { jsonError, requireReady } from "@/lib/server/http";
import { getWeek, toPlanView } from "@/lib/server/plans";
import { previousDate } from "@/lib/domain/dates";

const querySchema = z.object({ from: isoDateSchema });

/** Меню на 7 днів від дати from — для планування наперед. */
export async function GET(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return jsonError(400, "Некоректна дата");
  const { user, profile } = auth.state;
  const days = await getWeek(user, profile, parsed.data.from);
  const db = await readDb();
  const byDate = new Map(db.plans.filter((p) => p.userId === user.id).map((p) => [p.date, p]));
  return Response.json({ days: days.map((d) => toPlanView(d, profile, byDate.get(previousDate(d.date, 1)))) });
}
