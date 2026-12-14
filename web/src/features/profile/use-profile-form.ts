"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { meViewSchema } from "@/lib/api/types";
import { api } from "@/lib/client/api";
import { recommendedKcal, targetProteinG } from "@/lib/domain/nutrition";
import { profileSchema, type Profile } from "@/lib/domain/schemas";

const DEFAULTS: Partial<Profile> = {
  mealsPerDay: 4,
  diet: "any",
  excludeAllergens: [],
  lactoseFree: false,
  cuisines: [],
  dislikes: [],
  customKcal: null,
  goal: "lose",
  activity: "light",
};

/** Жива оцінка калорійності, поки людина заповнює форму. null — даних ще недостатньо. */
function preview(v: Partial<Profile>): { kcal: number; protein: number } | null {
  const { sex, age, heightCm, weightKg, activity, goal } = v;
  if (!sex || !activity || !goal || !age || !heightCm || !weightKg) return null;
  if ([age, heightCm, weightKg].some((n) => !Number.isFinite(n))) return null;
  const parsed = profileSchema.pick({ age: true, heightCm: true, weightKg: true }).safeParse({ age, heightCm, weightKg });
  if (!parsed.success) return null;
  return { kcal: recommendedKcal({ sex, age, heightCm, weightKg, activity, goal }), protein: targetProteinG({ weightKg, goal }) };
}

export function useProfileForm(initial: Profile | null) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const form = useForm<Profile>({
    resolver: zodResolver(profileSchema),
    defaultValues: initial ? { ...DEFAULTS, ...initial } : DEFAULTS,
    mode: "onTouched",
  });
  const values = useWatch({ control: form.control });
  const estimate = preview(values);

  const mutation = useMutation({
    mutationFn: (profile: Profile) =>
      api(meViewSchema, "/api/profile", "PUT", { profile, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    onSuccess: (me) => {
      queryClient.setQueryData(["me"], me);
      void queryClient.invalidateQueries({ queryKey: ["plan"] });
      router.push("/today");
      router.refresh();
    },
  });

  return {
    form,
    estimate,
    customOn: values.customKcal !== null && values.customKcal !== undefined,
    onSubmit: form.handleSubmit((p) => mutation.mutate(p)),
    isPending: mutation.isPending || mutation.isSuccess,
    serverError: mutation.error?.message ?? null,
  };
}
