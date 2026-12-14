"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { planViewSchema, weekViewSchema, type PlanView, type WeekView } from "@/lib/api/types";
import { api, localIsoDate } from "@/lib/client/api";
import type { MealSlot } from "@/lib/domain/schemas";

/** Меню на 7 днів від сьогодні + «інша страва» для будь-якого дня. */
export function useWeek() {
  const [from] = useState(() => localIsoDate());
  const queryClient = useQueryClient();
  const key = ["week", from] as const;

  const query = useQuery({ queryKey: key, queryFn: () => api(weekViewSchema, `/api/week?from=${from}`) });

  const replaceDay = (plan: PlanView) => {
    queryClient.setQueryData<WeekView>(key, (w) => (w ? { days: w.days.map((d) => (d.date === plan.date ? plan : d)) } : w));
    queryClient.setQueryData(["plan", plan.date], plan);
  };

  const swap = useMutation({
    mutationFn: (v: { date: string; slot: MealSlot }) => api(planViewSchema, "/api/plan/swap", "POST", v),
    onSuccess: replaceDay,
  });

  return {
    query,
    today: from,
    swappingKey: swap.isPending && swap.variables ? `${swap.variables.date}:${swap.variables.slot}` : null,
    swapError: swap.error?.message ?? null,
    swap: (date: string, slot: MealSlot) => swap.mutate({ date, slot }),
  };
}
