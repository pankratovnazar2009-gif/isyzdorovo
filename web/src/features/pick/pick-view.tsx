"use client";

import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/state-views";
import { SLOT_UK } from "@/lib/client/labels";
import { stagger } from "@/lib/client/stagger";
import type { Recipe } from "@/lib/domain/schemas";
import { PickControls } from "./pick-controls";
import { PickOption } from "./pick-option";
import { usePickStore } from "./pick-store";
import { usePick } from "./use-pick";

const fmtHour = (h: number) => `${String(h).padStart(2, "0")}:00`;
const HEAVY_MEAL_KCAL = 1100;

/** Екран «Підібрати»: що з'їсти зараз і потім, щоб калорії розподілились на кілька прийомів. */
export function PickView({ arts }: { arts: Record<string, Recipe["art"]> }) {
  const { query, hour, isNow, meals, eat } = usePick();
  const reshuffle = usePickStore((s) => s.reshuffle);
  const data = query.data;

  return (
    <div className="flex flex-col gap-4">
      <header className="reveal">
        <p className="text-small font-semibold text-muted">Під твій час і норму на решту дня</p>
        <h1 className="mt-1 font-heading text-display font-bold">Що з&apos;їсти?</h1>
      </header>

      <div className="reveal" style={stagger(1)}>
        <PickControls hour={hour} />
      </div>

      {eat.isSuccess ? (
        <p role="status" className="rounded-md bg-accent-soft px-4 py-3 text-small font-semibold">
          Додали до з&apos;їденого сьогодні. Нижче — що лишилось на потім.
        </p>
      ) : null}
      {eat.isError ? (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-small font-semibold text-danger">
          {eat.error.message}
        </p>
      ) : null}

      {query.isPending ? (
        <div className="flex flex-col gap-2.5" aria-busy="true" aria-label="Підбираємо страви">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-[108px] rounded-md" />
          ))}
        </div>
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />
      ) : data && data.groups.length === 0 ? (
        <EmptyState
          title={data.budgetKcal < 120 ? "На сьогодні норму вже з'їдено" : "Нічого не підійшло"}
          text={
            data.budgetKcal < 120
              ? "Якщо голодно — краще легкий перекус: фрукт, кефір або овочі."
              : "Спробуй менше прийомів або більше часу на готування."
          }
        />
      ) : data ? (
        <div className={`flex flex-col gap-5 transition-opacity duration-[var(--duration-base)] ${query.isFetching ? "opacity-60" : ""}`}>
          {meals < 3 && data.budgetKcal / meals > HEAVY_MEAL_KCAL ? (
            <p className="rounded-md bg-surface-2 px-4 py-3 text-small">
              Це дуже велика порція за раз. Якщо плануєш ще поїсти, обери 2–3 прийоми — і їжа розподілиться.
            </p>
          ) : null}
          {data.groups.map((g, gi) => (
            <section key={`${g.hour}-${gi}`} className="reveal" style={stagger(gi + 2)} aria-labelledby={`pick-g${gi}`}>
              <div className="mb-2.5 flex items-baseline justify-between gap-3">
                <h2 id={`pick-g${gi}`} className="font-heading text-title font-bold">
                  {gi === 0 && isNow ? "Зараз" : `О ${fmtHour(g.hour)}`}
                  <span className="ml-2 text-small font-semibold text-muted">{SLOT_UK[g.slot]}</span>
                </h2>
              </div>
              {g.options.length === 0 ? (
                <p className="text-small text-muted">Під ці умови страв немає — спробуй більше часу на готування.</p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {g.options.map((o) => (
                    <PickOption
                      key={o.recipeId}
                      option={o}
                      art={arts[o.recipeId]}
                      busy={eat.isPending}
                      onEat={gi === 0 ? () => eat.mutate({ recipeId: o.recipeId, portion: o.portion, nextHour: data.groups[1]?.hour ?? null }) : undefined}
                    />
                  ))}
                </ul>
              )}
            </section>
          ))}
          <Button variant="outline" className="self-center" onClick={reshuffle} disabled={query.isFetching}>
            <Shuffle size={16} aria-hidden /> Інші варіанти
          </Button>
        </div>
      ) : null}
    </div>
  );
}
