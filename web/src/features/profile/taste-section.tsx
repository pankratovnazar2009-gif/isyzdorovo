"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import { CUISINES, DISLIKES } from "@/lib/domain/preferences";
import type { Profile } from "@/lib/domain/schemas";
import { ChipMultiSelect } from "./chip-multi-select";
import { CUISINE_LABELS, DISLIKE_LABELS } from "./profile.constants";
import { SectionCard } from "./section-card";

/** Крок «Смаки»: які кухні частіше пропонувати і що прибрати з меню взагалі. */
export function TasteSection({ form }: { form: UseFormReturn<Profile> }) {
  const { control } = form;
  return (
    <SectionCard step={4} id="sec-taste" title="Що любиш їсти">
      <Controller
        control={control}
        name="cuisines"
        render={({ field }) => (
          <ChipMultiSelect
            legend="Улюблені кухні"
            hint="Їх страви будуть у меню частіше. Нічого не обрано — пропонуємо всі порівну."
            tone="include"
            options={CUISINES}
            labels={CUISINE_LABELS}
            value={field.value ?? []}
            onChange={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="dislikes"
        render={({ field }) => (
          <ChipMultiSelect
            legend="Не люблю"
            hint="Страви з цим не пропонуватимемо зовсім."
            options={DISLIKES}
            labels={DISLIKE_LABELS}
            value={field.value ?? []}
            onChange={field.onChange}
          />
        )}
      />
    </SectionCard>
  );
}
