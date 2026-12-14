import { jsonError, toMeView } from "@/lib/server/http";
import { requireUser } from "@/lib/server/session";

export async function GET() {
  const user = await requireUser();
  if (!user) return jsonError(401, "Потрібно увійти");
  return Response.json(toMeView(user));
}
