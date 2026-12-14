"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { planViewSchema, type PlanView } from "@/lib/api/types";
import { api, localIsoDate } from "@/lib/client/api";
import type { MealSlot } from "@/lib/domain/schemas";

export function usePlan() {
  const [date] = useState(() => localIsoDate());
  const queryClient = useQueryClient();
  const key = ["plan", date] as const;

  const query = useQuery({
    queryKey: key,
    queryFn: () => api(planViewSchema, `/api/plan?date=${date}`),
  });

  const store = (plan: PlanView) => queryClient.setQueryData(key, plan);

  const swap = useMutation({
    mutationFn: (slot: MealSlot) => api(planViewSchema, "/api/plan/swap", "POST", { date, slot }),
    onSuccess: store,
  });

  const done = useMutation({
    mutationFn: (v: { slot: MealSlot; done: boolean }) => api(planViewSchema, "/api/plan/done", "POST", { date, ...v }),
    onSuccess: (plan) => {
      store(plan);
      void queryClient.invalidateQueries({ queryKey: ["pick"] });
    },
  });

  const removeExtra = useMutation({
    mutationFn: (id: string) => api(planViewSchema, "/api/plan/extra", "DELETE", { date, id }),
    onSuccess: (plan) => {
      store(plan);
      void queryClient.invalidateQueries({ queryKey: ["pick"] });
    },
  });

  const repeat = useMutation({
    mutationFn: (slot: MealSlot) => api(planViewSchema, "/api/plan/repeat", "POST", { date, slot }),
    onSuccess: store,
  });

  /** Слот, з яким зараз іде операція, — його кнопки вимикаємо. */
  const busySlot: MealSlot | null = swap.isPending ? (swap.variables ?? null) : done.isPending ? (done.variables?.slot ?? null) : null;

  return {
    query,
    busySlot,
    swappingSlot: swap.isPending ? (swap.variables ?? null) : null,
    actionError: swap.error?.message ?? done.error?.message ?? removeExtra.error?.message ?? repeat.error?.message ?? null,
    repeatingSlot: repeat.isPending ? (repeat.variables ?? null) : null,
    repeatYesterday: (slot: MealSlot) => repeat.mutate(slot),
    removingExtraId: removeExtra.isPending ? (removeExtra.variables ?? null) : null,
    removeExtra: (id: string) => removeExtra.mutate(id),
    swapMeal: (slot: MealSlot) => swap.mutate(slot),
    setDone: (slot: MealSlot, value: boolean) => done.mutate({ slot, done: value }),
  };
}
