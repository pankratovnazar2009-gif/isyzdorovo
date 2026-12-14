"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { mealOptionsViewSchema, planViewSchema } from "@/lib/api/types";
import { api } from "@/lib/client/api";
import type { MealSlot } from "@/lib/domain/schemas";

/** Список страв для прийому їжі й збереження вибору. */
export function useChooseMeal(date: string, slot: MealSlot) {
  const queryClient = useQueryClient();
  const options = useQuery({
    queryKey: ["meal-options", date, slot],
    queryFn: () => api(mealOptionsViewSchema, `/api/plan/options?date=${date}&slot=${slot}`),
  });
  const choose = useMutation({
    mutationFn: (recipeId: string) => api(planViewSchema, "/api/plan/set", "POST", { date, slot, recipeId }),
    onSuccess: (plan) => {
      queryClient.setQueryData(["plan", plan.date], plan);
      void queryClient.invalidateQueries({ queryKey: ["week"] });
      void queryClient.invalidateQueries({ queryKey: ["pick"] });
    },
  });
  return { options, choose };
}
