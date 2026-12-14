"use client";

import { ArrowLeft, Clock, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DishArt } from "@/components/dish-art/dish-art";
import { ErrorState } from "@/components/ui/state-views";
import { CUISINE_LABELS } from "@/features/profile/profile.constants";
import { fmtDayLabel, fmtPortion, SLOT_UK } from "@/lib/client/labels";
import { CUISINES, type Cuisine } from "@/lib/domain/preferences";
import type { MealSlot, Recipe } from "@/lib/domain/schemas";
import { useChooseMeal } from "./use-choose-meal";

type Props = { date: string; slot: MealSlot; arts: Record<string, Recipe["art"]>; backHref: string };

const isCuisine = (c: string): c is Cuisine => (CUISINES as readonly string[]).includes(c);

/** Вибір страви на конкретний прийом: усі, що підходять, з порцією під норму; угорі — найкращі для тебе. */
export function ChooseMeal({ date, slot, arts, backHref }: Props) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const { options, choose } = useChooseMeal(date, slot);
  const needle = q.trim().toLowerCase();
  const items = (options.data?.items ?? []).filter((i) => needle === "" || i.name.toLowerCase().includes(needle));

  return (
    <div className="flex flex-col gap-4">
      <header>
        <Link href={backHref} className="inline-flex items-center gap-1 rounded-full py-1 pr-2 text-small font-bold text-muted hover:text-text">
          <ArrowLeft size={16} aria-hidden /> Назад
        </Link>
        <p className="mt-1 text-small font-semibold text-muted first-letter:uppercase">{fmtDayLabel(date)}</p>
        <h1 className="font-heading text-display font-bold">{SLOT_UK[slot]}: що їстимеш?</h1>
      </header>
      <label className="flex h-13 items-center gap-3 rounded-full bg-surface px-5 shadow-card focus-within:outline-[2.5px] focus-within:outline-offset-2 focus-within:outline-ink focus-within:outline-solid">
        <Search size={20} className="text-muted" aria-hidden />
        <span className="sr-only">Пошук страви</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Знайти страву…" className="w-full bg-transparent font-medium outline-none placeholder:text-faint" />
      </label>
      {choose.error ? (
        <p role="alert" className="text-small font-semibold text-danger">
          {choose.error.message}
        </p>
      ) : null}
      {options.isPending ? (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Завантажуємо страви">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-[84px] rounded-md" />
          ))}
        </div>
      ) : options.isError ? (
        <ErrorState message={options.error.message} onRetry={() => void options.refetch()} />
      ) : items.length === 0 ? (
        <p className="text-small text-muted">Нічого не знайшлося.</p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Страви">
          {items.map((i) => (
            <li key={i.recipeId}>
              <button
                type="button"
                disabled={choose.isPending}
                onClick={() => choose.mutate(i.recipeId, { onSuccess: () => router.push(backHref) })}
                className={`card flex w-full items-center gap-3 rounded-md p-3 text-left transition-[background-color,transform] duration-[var(--duration-micro)] hover:bg-surface-2 active:scale-[0.98] disabled:opacity-60 ${
                  choose.isPending && choose.variables === i.recipeId ? "animate-pulse" : ""
                }`}
              >
                <DishArt art={arts[i.recipeId]} seed={i.recipeId} className="size-14 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug">{i.name}</span>
                  <span className="mt-0.5 block text-label text-muted">
                    {[isCuisine(i.cuisine) ? CUISINE_LABELS[i.cuisine] : null, i.portion !== 1 ? `${fmtPortion(i.portion)} порції` : null].filter(Boolean).join(" · ")}
                    {i.timeMin ? (
                      <>
                        {" · "}
                        <Clock size={11} className="inline align-[-1px]" aria-hidden /> {i.timeMin} хв
                      </>
                    ) : null}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
