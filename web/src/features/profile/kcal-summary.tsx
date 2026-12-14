"use client";

import { Flame } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { fmtKcal } from "@/lib/client/labels";
import type { Profile } from "@/lib/domain/schemas";
import { NumberField } from "./number-field";

type Props = {
  form: UseFormReturn<Profile>;
  estimate: { kcal: number; protein: number } | null;
  customOn: boolean;
  isPending: boolean;
  serverError: string | null;
  submitLabel: string;
};

/** Підсумок анкети: жовта картка з нормою, що перераховується наживо, і кнопка збереження. */
export function KcalSummary({ form, estimate, customOn, isPending, serverError, submitLabel }: Props) {
  const toggleCustom = (on: boolean) =>
    form.setValue("customKcal", on ? (estimate?.kcal ?? 1800) : null, { shouldValidate: true, shouldDirty: true });

  return (
    <section aria-labelledby="sec-kcal" className="flex flex-col gap-4">
      <div className="rounded-lg bg-accent p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="sec-kcal" className="text-small font-bold">Твоя денна норма</h2>
          <IconTile icon={Flame} tone="ink" size="sm" />
        </div>
        <p className="mt-2 flex items-baseline gap-2" aria-live="polite">
          <span className={`num text-hero font-bold ${estimate ? "" : "opacity-40"}`}>{estimate ? fmtKcal(estimate.kcal) : "—"}</span>
          <span className="font-bold">ккал</span>
        </p>
        <p className="mt-2 text-small font-medium">
          {estimate
            ? "Під цю норму застосунок сам рахує порції кожної страви — нічого рахувати не треба."
            : "Заповни стать, вік, зріст і вагу — порахуємо норму."}
        </p>
      </div>

      <div className="card p-5">
        <label className="flex cursor-pointer items-center justify-between gap-3 font-semibold">
          Хочу задати свою калорійність
          <input
            type="checkbox"
            role="switch"
            checked={customOn}
            onChange={(e) => toggleCustom(e.target.checked)}
            className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-line-strong transition-colors duration-[var(--duration-base)] before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-surface before:transition-transform before:duration-[var(--duration-base)] before:ease-[var(--ease-spring)] checked:bg-ink checked:before:translate-x-5 checked:before:bg-accent"
          />
        </label>
        {customOn ? (
          <div className="mt-4 max-w-44">
            <NumberField
              id="customKcal"
              label="Своя норма"
              unit="ккал"
              step="50"
              error={form.formState.errors.customKcal?.message}
              {...form.register("customKcal", { valueAsNumber: true })}
            />
          </div>
        ) : null}
      </div>

      {serverError ? (
        <p role="alert" className="text-small font-semibold text-danger">
          {serverError}
        </p>
      ) : null}
      <Button type="submit" variant="dark" size="lg" block disabled={isPending}>
        {isPending ? "Зберігаємо…" : submitLabel}
      </Button>
    </section>
  );
}
