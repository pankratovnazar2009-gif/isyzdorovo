"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { pickViewSchema, planViewSchema, type PlanView } from "@/lib/api/types";
import { api, localIsoDate } from "@/lib/client/api";
import { usePickStore } from "./pick-store";

export function usePick() {
  const [date] = useState(() => localIsoDate());
  const s = usePickStore();
  const hour = s.startHour ?? new Date().getHours();
  const kcal = s.kcalMode === "left" ? "left" : String(s.customKcal);
  const queryClient = useQueryClient();

  const params = new URLSearchParams({
    date,
    kcal,
    meals: String(s.meals),
    maxTime: String(s.maxTime),
    hour: String(hour),
    shuffle: String(s.shuffle),
  });

  const query = useQuery({
    queryKey: ["pick", date, kcal, s.meals, s.maxTime, hour, s.shuffle] as const,
    queryFn: () => api(pickViewSchema, `/api/pick?${params.toString()}`),
    placeholderData: keepPreviousData,
    enabled: s.kcalMode === "left" || (s.customKcal >= 100 && s.customKcal <= 3000),
  });

  /** «З'їм це» — додаємо страву до з'їденого сьогодні й переходимо до наступного прийому. */
  const eat = useMutation({
    mutationFn: (v: { recipeId: string; portion: number; nextHour: number | null }) =>
      api(planViewSchema, "/api/plan/extra", "POST", { date, recipeId: v.recipeId, portion: v.portion }),
    onSuccess: (plan: PlanView, v) => {
      queryClient.setQueryData(["plan", date], plan);
      s.consumeFirst(v.nextHour);
      void queryClient.invalidateQueries({ queryKey: ["pick"] });
    },
  });

  return { query, hour, isNow: s.startHour === null, meals: s.meals, eat };
}
