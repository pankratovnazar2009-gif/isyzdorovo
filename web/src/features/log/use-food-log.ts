"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  foodSearchViewSchema,
  planViewSchema,
  suggestionsViewSchema,
  type FoodEntry,
  type QuickItem,
} from "@/lib/api/types";
import { api, localIsoDate } from "@/lib/client/api";

const SEARCH_MIN = 2;

/** Усе для екрана «Записати їжу»: підказки, пошук і запис. Штрихкод і фото поки не підключені. */
export function useFoodLog(searchText: string) {
  const [date] = useState(() => localIsoDate());
  const [hour] = useState(() => new Date().getHours());
  const queryClient = useQueryClient();
  const q = searchText.trim();

  const suggestions = useQuery({
    queryKey: ["food-suggestions", date, hour],
    queryFn: () => api(suggestionsViewSchema, `/api/food/suggestions?date=${date}&hour=${hour}`),
  });

  const search = useQuery({
    queryKey: ["food-search", q],
    queryFn: () => api(foodSearchViewSchema, `/api/food/search?q=${encodeURIComponent(q)}`),
    enabled: q.length >= SEARCH_MIN,
    staleTime: 60_000,
  });

  const afterSave = () => {
    void queryClient.invalidateQueries({ queryKey: ["plan", date] });
    void queryClient.invalidateQueries({ queryKey: ["pick"] });
    void queryClient.invalidateQueries({ queryKey: ["food-suggestions"] });
  };

  const addFood = useMutation({
    mutationFn: (food: FoodEntry) => api(planViewSchema, "/api/plan/extra", "POST", { date, food }),
    onSuccess: afterSave,
  });

  const addQuick = useMutation({
    mutationFn: (item: QuickItem) =>
      api(planViewSchema, "/api/plan/extra", "POST", item.kind === "recipe" ? { date, recipeId: item.recipeId, portion: item.portion } : { date, food: item.food }),
    onSuccess: afterSave,
  });

  return {
    suggestions,
    search,
    searchActive: q.length >= SEARCH_MIN,
    addFood,
    addQuick,
  };
}
