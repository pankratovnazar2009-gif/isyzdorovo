import { notifySettingsSchema } from "@/lib/domain/schemas";
import { mutate } from "@/lib/server/db";
import { jsonError, parseBody, toMeView } from "@/lib/server/http";
import { requireUser } from "@/lib/server/session";

export async function PUT(req: Request) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Потрібно увійти");
  const body = await parseBody(req, notifySettingsSchema);
  if (!body.ok) return body.response;
  const updated = await mutate((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return null;
    u.notify = body.data;
    return structuredClone(u);
  });
  if (!updated) return jsonError(404, "Користувача не знайдено");
  return Response.json(toMeView(updated));
}
