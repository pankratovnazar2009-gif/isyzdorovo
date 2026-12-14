import { z } from "zod";
import type { FoodOption } from "@/lib/api/types";
import { searchFoods } from "@/lib/domain/foods";
import { jsonError, requireReady } from "@/lib/server/http";
import { searchProducts } from "@/lib/server/products";

const querySchema = z.object({ q: z.string().trim().min(2, "Мінімум 2 літери").max(60) });
const LIMIT = 8;

/** Пошук продукту за назвою: наша база продуктів + раніше відскановані товари. */
export async function GET(req: Request) {
  const auth = await requireReady();
  if (!auth.ok) return auth.response;
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(req.url).searchParams));
  if (!parsed.success) return jsonError(400, parsed.error.issues[0]?.message ?? "Некоректний запит");
  const { q } = parsed.data;
  const products: FoodOption[] = (await searchProducts(q, LIMIT)).map((p) => ({
    key: `p:${p.barcode}`, name: p.name, brand: p.brand, per100: p.per100, defaultGrams: p.servingG ?? 100, barcode: p.barcode,
  }));
  const base: FoodOption[] = searchFoods(q, LIMIT).map((f) => ({ key: `i:${f.id}`, name: f.name, per100: f.per100, defaultGrams: f.pieceG ?? 100 }));
  return Response.json({ items: [...products, ...base].slice(0, LIMIT) });
}
