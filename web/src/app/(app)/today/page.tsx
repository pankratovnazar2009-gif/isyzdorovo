import { TodayView } from "@/features/today/today-view";
import { RECIPES } from "@/lib/domain/recipes";

export default function TodayPage() {
  const arts = Object.fromEntries(RECIPES.map((r) => [r.id, r.art]));
  return <TodayView arts={arts} />;
}
