"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { ALLERGENS, type Profile } from "@/lib/domain/schemas";
import { ChipMultiSelect } from "./chip-multi-select";
import { ChoiceGroup } from "./choice-group";
import { ALLERGEN_LABELS, DIET_OPTIONS, MEALS_OPTIONS } from "./profile.constants";
import { SectionCard } from "./section-card";

export function PreferencesSection({ form }: { form: UseFormReturn<Profile> }) {
  const { control } = form;
  return (
    <SectionCard step={3} id="sec-menu" title="Меню">
      <Controller
        control={control}
        name="mealsPerDay"
        render={({ field }) => (
          <ChoiceGroup legend="Скільки разів на день" columns={2} options={MEALS_OPTIONS} value={field.value} onChange={field.onChange} />
        )}
      />
      <Controller
        control={control}
        name="diet"
        render={({ field }) => <ChoiceGroup legend="Харчування" options={DIET_OPTIONS} value={field.value} onChange={field.onChange} />}
      />
      <Controller
        control={control}
        name="lactoseFree"
        render={({ field }) => (
          <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md border-[1.5px] border-line px-4 py-3 has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink has-[:focus-visible]:outline-solid">
            <span>
              <span className="block font-bold">Без лактози</span>
              <span className="text-small text-muted">Без молока, кефіру, сиру, йогурту. Твердий сир можна.</span>
            </span>
            <input type="checkbox" role="switch" checked={field.value ?? false} onChange={(e) => field.onChange(e.target.checked)} className="peer sr-only" />
            <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-line-strong transition-colors duration-[var(--duration-micro)] peer-checked:bg-ink after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-surface after:transition-transform after:duration-[var(--duration-base)] peer-checked:after:translate-x-5" />
          </label>
        )}
      />
      <Controller
        control={control}
        name="excludeAllergens"
        render={({ field }) => (
          <ChipMultiSelect
            legend="Алергія або не можна"
            hint="Позначені продукти ніколи не потраплять у меню."
            options={ALLERGENS}
            labels={ALLERGEN_LABELS}
            value={field.value ?? []}
            onChange={field.onChange}
          />
        )}
      />
    </SectionCard>
  );
}
