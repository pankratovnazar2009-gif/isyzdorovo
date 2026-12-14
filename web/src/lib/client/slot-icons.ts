import { Apple, Croissant, Salad, Soup, type LucideIcon } from "lucide-react";
import type { MealSlot } from "@/lib/domain/schemas";

/** Іконка-категорія для кожного прийому їжі. */
export const SLOT_ICON: Record<MealSlot, LucideIcon> = {
  breakfast: Croissant,
  lunch: Soup,
  dinner: Salad,
  snack: Apple,
};
