import raw from "@/data/foods.json";
import { z } from "zod";
import { per100Schema } from "./schemas";

/** Базові продукти з КБЖВ на 100 г (з data/ingredients.json) — для ручного запису. */
const foodSchema = z.object({ id: z.string(), name: z.string(), per100: per100Schema, pieceG: z.number().optional() });
export type BaseFood = z.infer<typeof foodSchema>;

export const FOODS: readonly BaseFood[] = z.object({ foods: z.array(foodSchema) }).parse(raw).foods;

export function searchFoods(q: string, limit: number): BaseFood[] {
  const needle = q.toLowerCase();
  const starts = FOODS.filter((f) => f.name.toLowerCase().startsWith(needle));
  const contains = FOODS.filter((f) => !f.name.toLowerCase().startsWith(needle) && f.name.toLowerCase().includes(needle));
  return [...starts, ...contains].slice(0, limit);
}
