import { RecipesList, type RecipeCard } from "@/features/recipes/recipes-list";
import { RECIPES } from "@/lib/domain/recipes";

export default function RecipesPage() {
  const cards: RecipeCard[] = RECIPES.map((r) => ({
    id: r.id,
    name: r.name,
    meal: r.meal,
    timeMin: r.time_min,
    proteinSource: r.protein_source,
    cuisine: r.cuisine,
    lactoseFree: r.diet.includes("lactose_free"),
    art: r.art,
    searchText: r.ingredients.map((i) => i.name.toLowerCase()).join(" "),
  }));
  return (
    <div>
      <p className="reveal text-small font-semibold text-muted">{RECIPES.length} страв восьми кухонь — від сніданків до вечері</p>
      <h1 className="reveal mt-1 mb-5 font-heading text-display font-bold">Рецепти</h1>
      <RecipesList recipes={cards} />
    </div>
  );
}
