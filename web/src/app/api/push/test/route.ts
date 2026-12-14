import { jsonError, requireReady } from "@/lib/server/http";
import { pushConfigured, sendToUser } from "@/lib/server/push";

export async function POST() {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  if (!pushConfigured()) return jsonError(503, "Сповіщення на сервері не налаштовані (немає VAPID-ключів)");
  if (auth.state.user.pushSubscriptions.length === 0) return jsonError(409, "Немає активних підписок на цьому акаунті");
  const sent = await sendToUser(auth.state.user, {
    title: "Тестове сповіщення",
    body: "Так виглядатиме щоденне нагадування про меню.",
    url: "/today",
  });
  if (sent === 0) return jsonError(502, "Не вдалося доставити сповіщення. Спробуй вимкнути й увімкнути їх знову.");
  return Response.json({ sent });
}
