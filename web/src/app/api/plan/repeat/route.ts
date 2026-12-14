import { repeatBodySchema } from "@/lib/api/types";
import { isoDateSchema } from "@/lib/domain/schemas";
import { jsonError, parseBody, requireReady } from "@/lib/server/http";
import { planResponse, repeatYesterday } from "@/lib/server/plans";

/** «Як учора»: повторити вчорашню страву в цьому прийомі їжі. */
export async function POST(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const body = await parseBody(req, repeatBodySchema);
  if (!body.ok) return body.response;
  if (!isoDateSchema.safeParse(body.data.date).success) return jsonError(400, "Некоректна дата");
  const { user, profile } = auth.state;
  return planResponse(await repeatYesterday(user, profile, body.data.date, body.data.slot), profile);
}
