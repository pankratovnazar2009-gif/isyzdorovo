import { loginBodySchema } from "@/lib/api/types";
import { normalizeUaPhone } from "@/lib/domain/phone";
import { jsonError, parseBody } from "@/lib/server/http";
import { loginByPhone, setSessionCookie } from "@/lib/server/session";

export async function POST(req: Request) {
  const body = await parseBody(req, loginBodySchema);
  if (!body.ok) return body.response;
  const phone = normalizeUaPhone(body.data.phone);
  if (!phone) return jsonError(400, "Схоже, номер неповний. Приклад: 067 123 45 67");
  const { token, isNew } = await loginByPhone(phone);
  await setSessionCookie(token);
  return Response.json({ isNew });
}
