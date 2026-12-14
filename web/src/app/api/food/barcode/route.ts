import { z } from "zod";
import { jsonError, requireReady } from "@/lib/server/http";
import { findProduct } from "@/lib/server/products";

const querySchema = z.object({ code: z.string().regex(/^\d{6,14}$/, "Штрихкод — це 6–14 цифр") });

/** Продукт за штрихкодом. found: false — людина впише дані з етикетки, і продукт додасться в базу. */
export async function GET(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return jsonError(400, parsed.error.issues[0]?.message ?? "Некоректний штрихкод");
  const p = await findProduct(parsed.data.code);
  if (!p) return Response.json({ found: false, item: null });
  const name = p.brand && !p.name.includes(p.brand) ? `${p.name} (${p.brand})` : p.name;
  return Response.json({ found: true, item: { key: `p:${p.barcode}`, name: name.slice(0, 80), brand: p.brand, per100: p.per100, defaultGrams: p.servingG ?? 100, barcode: p.barcode } });
}
