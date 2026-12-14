import { PickView } from "@/features/pick/pick-view";
import { RECIPES } from "@/lib/domain/recipes";

export default function PickPage() {
  // Опис ілюстрацій передаємо одним разом — API підбору лишається компактним.
  const arts = Object.fromEntries(RECIPES.map((r) => [r.id, r.art]));
  return <PickView arts={arts} />;
}
