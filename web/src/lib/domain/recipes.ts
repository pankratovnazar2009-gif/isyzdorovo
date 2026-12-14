import raw from "@/data/recipes.json";
import { z } from "zod";
import { recipeSchema, type Recipe } from "./schemas";

// Дані валідуються один раз при завантаженні модуля: якщо JSON зламаний — падаємо одразу з поясненням.
const parsed = z.object({ recipes: z.array(recipeSchema) }).parse(raw);

export const RECIPES: readonly Recipe[] = parsed.recipes;
const byId = new Map(RECIPES.map((r) => [r.id, r]));

export function getRecipe(id: string): Recipe | undefined {
  return byId.get(id);
}
