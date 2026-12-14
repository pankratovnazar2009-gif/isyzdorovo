import { z } from "zod";
import type { Per100, Product } from "@/lib/domain/schemas";
import { mutate, readDb } from "./db";

const OFF_URL = "https://world.openfoodfacts.org/api/v2/product";
const OFF_FIELDS = "product_name,product_name_uk,brands,nutriments,serving_quantity";
const OFF_TIMEOUT_MS = 6000;

const offSchema = z.object({
  status: z.number(),
  product: z
    .object({
      product_name: z.string().optional(),
      product_name_uk: z.string().optional(),
      brands: z.string().optional(),
      serving_quantity: z.union([z.number(), z.string()]).optional(),
      nutriments: z
        .object({
          "energy-kcal_100g": z.number().optional(),
          proteins_100g: z.number().optional(),
          fat_100g: z.number().optional(),
          carbohydrates_100g: z.number().optional(),
        })
        .optional(),
    })
    .optional(),
});

const r1 = (x: number) => Math.round(x * 10) / 10;

/** Open Food Facts: відкрита безкоштовна база штрихкодів. Повертає null, якщо продукту немає або немає калорійності. */
async function fromOpenFoodFacts(barcode: string): Promise<Product | null> {
  let raw: unknown;
  try {
    const res = await fetch(`${OFF_URL}/${barcode}?fields=${OFF_FIELDS}`, {
      headers: { "User-Agent": "Tarilka/0.1 (meal planner)" },
      signal: AbortSignal.timeout(OFF_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    raw = await res.json();
  } catch {
    return null;
  }
  const parsed = offSchema.safeParse(raw);
  if (!parsed.success || parsed.data.status !== 1 || !parsed.data.product) return null;
  const p = parsed.data.product;
  const n = p.nutriments;
  const name = (p.product_name_uk || p.product_name || "").trim().slice(0, 80);
  if (!name || n?.["energy-kcal_100g"] === undefined) return null;
  const serving = Number(p.serving_quantity);
  return {
    barcode,
    name,
    brand: p.brands?.split(",")[0]?.trim().slice(0, 60) || undefined,
    per100: {
      kcal: Math.round(n["energy-kcal_100g"]),
      protein_g: r1(n.proteins_100g ?? 0),
      fat_g: r1(n.fat_100g ?? 0),
      carbs_g: r1(n.carbohydrates_100g ?? 0),
    },
    servingG: Number.isFinite(serving) && serving > 0 && serving <= 2000 ? serving : undefined,
    source: "openfoodfacts",
    addedAt: new Date().toISOString(),
  };
}

/** Шукає продукт: спершу у своїй базі, потім в Open Food Facts (і запам'ятовує знайдене). */
export async function findProduct(barcode: string): Promise<Product | null> {
  const local = (await readDb()).products.find((p) => p.barcode === barcode);
  if (local) return local;
  const remote = await fromOpenFoodFacts(barcode);
  if (!remote) return null;
  await mutate((db) => {
    if (!db.products.some((p) => p.barcode === barcode)) db.products.push(remote);
  });
  return remote;
}

/** Продукт, який користувач вписав сам після сканування, — поповнює спільну базу. Чужі записи не перезаписує. */
export async function saveUserProduct(barcode: string, name: string, per100: Per100): Promise<void> {
  await mutate((db) => {
    if (db.products.some((p) => p.barcode === barcode)) return;
    db.products.push({ barcode, name, per100, source: "user", addedAt: new Date().toISOString() });
  });
}

/** Пошук за назвою серед збережених продуктів — для ручного запису. */
export async function searchProducts(q: string, limit: number): Promise<Product[]> {
  const needle = q.toLowerCase();
  return (await readDb()).products.filter((p) => `${p.name} ${p.brand ?? ""}`.toLowerCase().includes(needle)).slice(0, limit);
}
