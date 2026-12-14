import { create } from "zustand";
import type { Cuisine } from "@/lib/domain/preferences";
import type { MealSlot } from "@/lib/domain/schemas";

/** Групи за часом готування: швидко / до пів години / довше. */
export const TIME_BUCKETS = ["all", "15", "30", "long"] as const;
export type TimeBucket = (typeof TIME_BUCKETS)[number];

export function inTimeBucket(timeMin: number | null, bucket: TimeBucket): boolean {
  if (bucket === "all") return true;
  if (timeMin === null) return false;
  if (bucket === "15") return timeMin <= 15;
  if (bucket === "30") return timeMin <= 30;
  return timeMin > 30;
}

type RecipeFilterState = {
  meal: MealSlot | "all";
  search: string;
  time: TimeBucket;
  cuisine: Cuisine | "all";
  lactoseFreeOnly: boolean;
  setCuisine: (cuisine: Cuisine | "all") => void;
  toggleLactoseFree: () => void;
  setTime: (time: TimeBucket) => void;
  setMeal: (meal: MealSlot | "all") => void;
  setSearch: (search: string) => void;
  reset: () => void;
};

/** UI-стан фільтрів списку рецептів: зберігається між переходами екранами. */
export const useRecipeFilter = create<RecipeFilterState>((set) => ({
  meal: "all",
  search: "",
  time: "all",
  cuisine: "all",
  lactoseFreeOnly: false,
  setCuisine: (cuisine) => set({ cuisine }),
  toggleLactoseFree: () => set((s) => ({ lactoseFreeOnly: !s.lactoseFreeOnly })),
  setTime: (time) => set({ time }),
  setMeal: (meal) => set({ meal }),
  setSearch: (search) => set({ search }),
  reset: () => set({ meal: "all", search: "", time: "all", cuisine: "all", lactoseFreeOnly: false }),
}));
