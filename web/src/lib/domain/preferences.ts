import type { Recipe } from "./schemas";

/** Кухні, за якими людина обирає, що любить. «modern» — сучасні боули, смузі, фітнес-страви. */
export const CUISINES = ["ukrainian", "european", "italian", "asian", "georgian", "mexican", "middle_east", "modern"] as const;
export type Cuisine = (typeof CUISINES)[number];

/** Продукти, які часто не люблять. Страви з ними не потрапляють у меню. */
export const DISLIKES = ["fish", "seafood", "offal", "mushrooms", "legumes", "pork", "beef", "spicy", "cottage"] as const;
export type Dislike = (typeof DISLIKES)[number];

const DISLIKE_INGREDIENTS: Record<Dislike, readonly string[]> = {
  fish: ["cod", "hake", "pollock", "salmon", "trout", "smoked_salmon", "tuna_canned", "herring_salted", "mackerel"],
  seafood: ["shrimp", "squid", "mussels"],
  offal: ["chicken_liver", "beef_liver"],
  mushrooms: ["mushrooms"],
  legumes: ["chickpeas_cooked", "lentils_red", "kidney_beans_cooked", "white_beans_cooked", "peas_split", "hummus"],
  pork: ["pork_tenderloin", "pork_mince", "bacon"],
  beef: ["beef_lean", "beef_mince", "beef_liver"],
  spicy: ["chili"],
  cottage: ["cottage_2", "cottage_5"],
};

export function hasDisliked(r: Recipe, dislikes: readonly Dislike[]): boolean {
  if (dislikes.length === 0) return false;
  const ids = new Set(r.ingredients.map((i) => i.id));
  return dislikes.some((d) => DISLIKE_INGREDIENTS[d].some((id) => ids.has(id)));
}
