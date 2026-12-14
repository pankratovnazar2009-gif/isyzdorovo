"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { EmptyState, ErrorState } from "@/components/ui/state-views";
import { fmtDayLabel, SLOT_UK } from "@/lib/client/labels";
import { stagger } from "@/lib/client/stagger";
import type { Recipe } from "@/lib/domain/schemas";
import { DayBanner } from "./day-banner";
import { DayTrack } from "./day-track";
import { ExtrasList } from "./extras-list";
import { MealRow } from "./meal-row";
import { TastesHint } from "./tastes-hint";
import { TodaySkeleton } from "./today-skeleton";
import { usePlan } from "./use-plan";
import { YesterdayStrip } from "./yesterday-strip";

export function TodayView({ arts }: { arts: Record<string, Recipe["art"]> }) {
  const { query, busySlot, swappingSlot, actionError, swapMeal, setDone, removingExtraId, removeExtra, repeatingSlot, repeatYesterday } = usePlan();

  if (query.isPending) return <TodaySkeleton />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />;

  const plan = query.data;
  if (plan.meals.length === 0) {
    return (
      <EmptyState
        title="Під твої обмеження страв не знайшлося"
        text="Схоже, фільтри харчування й алергенів виключили всі рецепти. Пом'якш обмеження в профілі — і меню з'явиться."
        action={
          <Link href="/onboarding" className="inline-flex h-11 items-center rounded-full bg-ink px-5 text-small font-bold text-on-ink">
            Змінити обмеження
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="reveal flex items-start justify-between gap-4">
        <div>
          <p className="text-small font-semibold text-muted first-letter:uppercase">{fmtDayLabel(plan.date)}</p>
          <h1 className="mt-1 font-heading text-display font-bold">Що їмо сьогодні?</h1>
        </div>
        <Link
          href="/settings"
          aria-label="Профіль"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-soft transition-transform duration-[var(--duration-micro)] hover:bg-accent active:scale-90"
        >
          <UserRound size={22} aria-hidden />
        </Link>
      </header>

      {plan.needsTastes ? (
        <div className="reveal">
          <TastesHint />
        </div>
      ) : null}
      <div className="reveal" style={stagger(1)}>
        <DayBanner plan={plan} />
      </div>
      <div className="reveal" style={stagger(2)}>
        <DayTrack plan={plan} />
      </div>

      <h2 className="reveal mt-3 font-heading text-title font-bold" style={stagger(4)}>
        Меню на сьогодні
      </h2>
      {actionError ? (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-small font-semibold text-danger">
          {actionError}
        </p>
      ) : null}
      <ol className="flex flex-col gap-3">
        {plan.meals.map((m, i) => (
          <MealRow
            key={`${m.slot}-${m.recipeId}`}
            date={plan.date}
            meal={m}
            art={arts[m.recipeId]}
            index={i}
            busy={busySlot !== null}
            swapping={swappingSlot === m.slot}
            onSwap={() => swapMeal(m.slot)}
            onToggleDone={() => setDone(m.slot, !m.done)}
          />
        ))}
      </ol>
      <YesterdayStrip items={plan.yesterday} busySlot={repeatingSlot} onRepeat={repeatYesterday} />
      {plan.missingSlots.length > 0 ? (
        <p className="text-small text-muted">
          Для «{plan.missingSlots.map((s) => SLOT_UK[s]).join(", ")}» не знайшлося страв під твої обмеження.
        </p>
      ) : null}
      <ExtrasList extras={plan.extras} arts={arts} removingId={removingExtraId} onRemove={removeExtra} />
    </div>
  );
}
