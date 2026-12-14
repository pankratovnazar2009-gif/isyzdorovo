import { z } from "zod";
import { jsonError, parseBody, requireReady } from "@/lib/server/http";
import { recognizeFood, recognizerConfigured } from "@/lib/server/recognize";

/** ~3 МБ base64 — з запасом для фото, яке клієнт уже стиснув до 1024 px. */
const MAX_IMAGE_CHARS = 4_000_000;
const bodySchema = z.object({
  image: z.string().min(100).max(MAX_IMAGE_CHARS, "Фото завелике"),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
});

/** Чи підключене розпізнавання — щоб клієнт не показував кнопку, яка точно не спрацює. */
export async function GET() {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  return Response.json({ enabled: recognizerConfigured() });
}

/** Розпізнати їжу на фото. Фото ніде не зберігаємо — лише передаємо в модель. */
export async function POST(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const body = await parseBody(req, bodySchema);
  if (!body.ok) return body.response;
  const result = await recognizeFood(body.data.image, body.data.mimeType);
  if (!result.ok) return jsonError(result.status, result.error);
  return Response.json(result.view);
}
