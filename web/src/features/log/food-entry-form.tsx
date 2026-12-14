"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { foodEntrySchema, type FoodEntry } from "@/lib/api/types";

type Props = {
  initial: FoodEntry;
  isPending: boolean;
  error: string | null;
  onSave: (food: FoodEntry) => void;
  onCancel: () => void;
};

const FIELD =
  "h-12 w-full rounded-md border-[1.5px] border-line bg-surface px-3 font-semibold outline-none transition-colors duration-[var(--duration-micro)] focus:border-ink aria-[invalid=true]:border-danger";

/** Запис «з'їв щось інше»: лише назва і, за бажанням, скільки. Без калорій — нічого рахувати не треба. */
export function FoodEntryForm({ initial, isPending, error, onSave, onCancel }: Props) {
  const { register, handleSubmit, formState } = useForm<FoodEntry>({ resolver: zodResolver(foodEntrySchema), defaultValues: initial });
  const err = formState.errors;

  return (
    <form onSubmit={(e) => void handleSubmit(onSave)(e)} className="card flex flex-col gap-4 p-5" noValidate>
      <label className="flex flex-col gap-1">
        <span className="text-small font-bold">Що з&apos;їв</span>
        <input autoComplete="off" placeholder="Наприклад: піца в кафе" aria-invalid={err.name ? true : undefined} className={FIELD} {...register("name")} />
        {err.name ? (
          <span role="alert" className="text-small font-semibold text-danger">
            {err.name.message}
          </span>
        ) : null}
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-small font-bold">
          Скільки, г <span className="font-medium text-muted">— необов&apos;язково</span>
        </span>
        <input
          type="number"
          inputMode="numeric"
          aria-invalid={err.grams ? true : undefined}
          className={`${FIELD} num`}
          {...register("grams", { setValueAs: (v: string) => (v === "" || v === null ? undefined : Number(v)) })}
        />
        {err.grams ? (
          <span role="alert" className="text-small font-semibold text-danger">
            {err.grams.message}
          </span>
        ) : null}
      </label>
      {error ? (
        <p role="alert" className="text-small font-semibold text-danger">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
          Скасувати
        </Button>
        <Button type="submit" className="flex-1" disabled={isPending}>
          {isPending ? "Записую…" : "Записати"}
        </Button>
      </div>
    </form>
  );
}
