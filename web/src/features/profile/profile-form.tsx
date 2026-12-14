"use client";

import { Controller } from "react-hook-form";
import type { Profile } from "@/lib/domain/schemas";
import { ChoiceGroup } from "./choice-group";
import { KcalSummary } from "./kcal-summary";
import { NumberField } from "./number-field";
import { PreferencesSection } from "./preferences-section";
import { SectionCard } from "./section-card";
import { TasteSection } from "./taste-section";
import { ACTIVITY_OPTIONS, GOAL_OPTIONS, SEX_OPTIONS } from "./profile.constants";
import { useProfileForm } from "./use-profile-form";

export function ProfileForm({ initial, submitLabel }: { initial: Profile | null; submitLabel: string }) {
  const { form, estimate, customOn, onSubmit, isPending, serverError } = useProfileForm(initial);
  const { control, register, formState } = form;
  const e = formState.errors;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <SectionCard step={1} id="sec-body" title="Про тебе">
        <Controller
          control={control}
          name="sex"
          render={({ field, fieldState }) => (
            <ChoiceGroup legend="Стать" columns={2} options={SEX_OPTIONS} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
        <div className="grid grid-cols-3 gap-2.5">
          <NumberField id="age" label="Вік" unit="р." error={e.age?.message} {...register("age", { valueAsNumber: true })} />
          <NumberField id="height" label="Зріст" unit="см" error={e.heightCm?.message} {...register("heightCm", { valueAsNumber: true })} />
          <NumberField id="weight" label="Вага" unit="кг" step="0.1" error={e.weightKg?.message} {...register("weightKg", { valueAsNumber: true })} />
        </div>
      </SectionCard>

      <SectionCard step={2} id="sec-rhythm" title="Ритм і мета">
        <Controller
          control={control}
          name="activity"
          render={({ field, fieldState }) => (
            <ChoiceGroup legend="Активність" options={ACTIVITY_OPTIONS} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
        <Controller
          control={control}
          name="goal"
          render={({ field, fieldState }) => (
            <ChoiceGroup legend="Мета" options={GOAL_OPTIONS} value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
      </SectionCard>

      <PreferencesSection form={form} />
      <TasteSection form={form} />

      <KcalSummary
        form={form}
        estimate={estimate}
        customOn={customOn}
        isPending={isPending}
        serverError={serverError}
        submitLabel={submitLabel}
      />
    </form>
  );
}
