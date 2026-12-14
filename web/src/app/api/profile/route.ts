import { z } from "zod";
import { profileSchema } from "@/lib/domain/schemas";
import { mutate } from "@/lib/server/db";
import { jsonError, parseBody, toMeView } from "@/lib/server/http";
import { dateInZone, dropPlansFrom } from "@/lib/server/plans";
import { requireUser } from "@/lib/server/session";

const bodySchema = z.object({ profile: profileSchema, timeZone: z.string().optional() });

export async function PUT(req: Request) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Потрібно увійти");
  const body = await parseBody(req, bodySchema);
  if (!body.ok) return body.response;

  const updated = await mutate((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return null;
    u.profile = body.data.profile;
    if (body.data.timeZone) u.notify.timeZone = body.data.timeZone;
    dropPlansFrom(db, u.id, dateInZone(u.notify.timeZone));
    return structuredClone(u);
  });
  if (!updated) return jsonError(404, "Користувача не знайдено");
  return Response.json(toMeView(updated));
}
