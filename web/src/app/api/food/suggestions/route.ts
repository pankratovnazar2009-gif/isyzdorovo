import { z } from "zod";
import { isoDateSchema } from "@/lib/domain/schemas";
import { readDb } from "@/lib/server/db";
import { suggestions } from "@/lib/server/food-log";
import { jsonError, requireReady } from "@/lib/server/http";

const querySchema = z.object({ date: isoDateSchema, hour: z.coerce.number().int().min(0).max(23) });

/** «Як учора» і «Твоє звичне» для швидкого запису. */
export async function GET(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return jsonError(400, "Некоректні параметри");
  return Response.json(suggestions(await readDb(), auth.state.user, parsed.data.date, parsed.data.hour));
}
