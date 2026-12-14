import { z } from "zod";
import { pushSubscriptionSchema } from "@/lib/domain/schemas";
import { mutate } from "@/lib/server/db";
import { jsonError, parseBody, toMeView } from "@/lib/server/http";
import { requireUser } from "@/lib/server/session";

export async function POST(req: Request) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Потрібно увійти");
  const body = await parseBody(req, z.object({ subscription: pushSubscriptionSchema }));
  if (!body.ok) return body.response;
  const sub = body.data.subscription;
  const updated = await mutate((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return null;
    u.pushSubscriptions = [...u.pushSubscriptions.filter((s) => s.endpoint !== sub.endpoint), sub];
    u.notify.enabled = true;
    return structuredClone(u);
  });
  if (!updated) return jsonError(404, "Користувача не знайдено");
  return Response.json(toMeView(updated));
}

export async function DELETE(req: Request) {
  const user = await requireUser();
  if (!user) return jsonError(401, "Потрібно увійти");
  const body = await parseBody(req, z.object({ endpoint: z.string() }));
  if (!body.ok) return body.response;
  const updated = await mutate((db) => {
    const u = db.users.find((x) => x.id === user.id);
    if (!u) return null;
    u.pushSubscriptions = u.pushSubscriptions.filter((s) => s.endpoint !== body.data.endpoint);
    if (u.pushSubscriptions.length === 0) u.notify.enabled = false;
    return structuredClone(u);
  });
  if (!updated) return jsonError(404, "Користувача не знайдено");
  return Response.json(toMeView(updated));
}
