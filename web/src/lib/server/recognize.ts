import { z } from "zod";
import { recognizedItemSchema, type RecognizeView } from "@/lib/api/types";

const API = "https://generativelanguage.googleapis.com/v1beta/models";
/** «gemini-flash-latest» — актуальна безкоштовна Flash-модель; можна перевизначити в GEMINI_MODEL. */
const DEFAULT_MODEL = "gemini-flash-latest";
const TIMEOUT_MS = 25_000;

const PROMPT = `Ти — дієтолог. На фото їжа. Визнач кожну страву або продукт окремо, оціни вагу порції в грамах
і калорійність та БЖВ на 100 г (як у таблицях калорійності). Назви — українською, коротко (до 40 символів),
по-домашньому: «Гречка відварна», «Котлета куряча», «Салат з огірків і помідорів».
Якщо на фото немає їжі — поверни порожній список і поясни в note. Не вигадуй страв, яких не видно.`;

/** Структура відповіді для Gemini (OpenAPI-підмножина) — модель зобов'язана повернути саме такий JSON. */
const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    items: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          grams: { type: "NUMBER" },
          kcal_100g: { type: "NUMBER" },
          protein_100g: { type: "NUMBER" },
          fat_100g: { type: "NUMBER" },
          carbs_100g: { type: "NUMBER" },
        },
        required: ["name", "grams", "kcal_100g", "protein_100g", "fat_100g", "carbs_100g"],
      },
    },
    note: { type: "STRING", nullable: true },
  },
  required: ["items"],
} as const;

const geminiSchema = z.object({
  candidates: z.array(z.object({ content: z.object({ parts: z.array(z.object({ text: z.string().optional() })) }) })).min(1),
});
const modelOutputSchema = z.object({
  items: z.array(
    z.object({
      name: z.string(),
      grams: z.number(),
      kcal_100g: z.number(),
      protein_100g: z.number(),
      fat_100g: z.number(),
      carbs_100g: z.number(),
    }),
  ),
  note: z.string().nullable().optional(),
});

export type RecognizeResult = { ok: true; view: RecognizeView } | { ok: false; status: number; error: string };

const clamp = (x: number, max: number) => Math.min(Math.max(Math.round(x * 10) / 10, 0), max);

export function recognizerConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

/** Розпізнає їжу на фото через Google Gemini. Результат — оцінка: людина перевіряє й править перед записом. */
export async function recognizeFood(imageBase64: string, mimeType: string): Promise<RecognizeResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { ok: false, status: 503, error: "Розпізнавання фото ще не підключене. Запиши вручну." };
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  let raw: unknown;
  try {
    const res = await fetch(`${API}/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ inline_data: { mime_type: mimeType, data: imageBase64 } }, { text: PROMPT }] }],
        generationConfig: { responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA, temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 429) return { ok: false, status: 429, error: "Безкоштовний ліміт розпізнавань на зараз вичерпано. Спробуй за хвилину або запиши вручну." };
    if (!res.ok) return { ok: false, status: 502, error: "Сервіс розпізнавання не відповів. Запиши вручну." };
    raw = await res.json();
  } catch {
    return { ok: false, status: 504, error: "Розпізнавання надто довго відповідало. Спробуй ще раз." };
  }

  const text = geminiSchema.safeParse(raw).data?.candidates[0]?.content.parts.find((p) => p.text)?.text;
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  const out = modelOutputSchema.safeParse(json);
  if (!out.success) return { ok: false, status: 502, error: "Не вдалося розібрати відповідь. Спробуй інше фото." };

  const items = out.data.items
    .map((i) => ({
      name: i.name.trim().slice(0, 80),
      grams: clamp(i.grams, 3000),
      per100: { kcal: clamp(i.kcal_100g, 950), protein_g: clamp(i.protein_100g, 100), fat_g: clamp(i.fat_100g, 100), carbs_g: clamp(i.carbs_100g, 100) },
    }))
    .filter((i) => recognizedItemSchema.safeParse(i).success);
  return { ok: true, view: { items, note: out.data.note ?? null } };
}
