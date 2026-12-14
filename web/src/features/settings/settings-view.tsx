"use client";

import { Activity, ChevronRight, Leaf, LogOut, Ruler, Target, UserRound } from "lucide-react";
import Link from "next/link";
import { IconTile } from "@/components/ui/icon-tile";
import { ErrorState } from "@/components/ui/state-views";
import { fmtKcal } from "@/lib/client/labels";
import { stagger } from "@/lib/client/stagger";
import { formatUaPhone } from "@/lib/domain/phone";
import { ACTIVITY_OPTIONS, DIET_OPTIONS, GOAL_OPTIONS } from "../profile/profile.constants";
import { NotificationsPanel } from "./notifications-panel";
import { SettingsRow } from "./settings-row";
import { useLogout, useMe } from "./use-me";

const labelOf = <V,>(opts: Array<{ value: V; label: string }>, v: V) => opts.find((o) => o.value === v)?.label ?? "—";

export function SettingsView() {
  const me = useMe();
  const logout = useLogout();

  if (me.isPending) {
    return (
      <div aria-busy="true" aria-label="Завантажуємо профіль" className="flex flex-col items-center gap-4">
        <div className="skeleton size-24 rounded-full" />
        <div className="skeleton h-6 w-48" />
        <div className="skeleton h-64 w-full rounded-lg" />
      </div>
    );
  }
  if (me.isError) return <ErrorState message={me.error.message} onRetry={() => void me.refetch()} />;

  const { profile, targetKcal } = me.data;
  return (
    <div className="flex flex-col gap-4">
      <header className="reveal flex flex-col items-center pt-2 text-center">
        <span className="flex size-24 items-center justify-center rounded-full border-4 border-surface bg-accent shadow-card" aria-hidden>
          <UserRound size={40} strokeWidth={1.8} />
        </span>
        <h1 className="mt-4 font-heading text-title font-bold">{profile?.name ?? formatUaPhone(me.data.phone)}</h1>
        {profile?.name ? <p className="mt-1 text-small text-muted">{formatUaPhone(me.data.phone)}</p> : null}
        <p className="mt-3 rounded-full bg-ink px-4 py-1.5 text-small font-bold text-on-ink">
          Норма: <span className="num text-accent">{targetKcal ? fmtKcal(targetKcal) : "—"}</span> ккал
        </p>
      </header>

      {profile ? (
        <section aria-labelledby="sec-params" className="reveal card px-5 pt-4 pb-2" style={stagger(1)}>
          <h2 id="sec-params" className="font-heading font-semibold">Твої параметри</h2>
          <dl className="mt-1 divide-y divide-line">
            <SettingsRow icon={Target} label="Мета">{labelOf(GOAL_OPTIONS, profile.goal)}</SettingsRow>
            <SettingsRow icon={Activity} label="Активність">{labelOf(ACTIVITY_OPTIONS, profile.activity)}</SettingsRow>
            <SettingsRow icon={Leaf} label="Харчування">{labelOf(DIET_OPTIONS, profile.diet)}</SettingsRow>
            <SettingsRow icon={Ruler} label="Параметри">
              {profile.age} р. · {profile.heightCm} см · {profile.weightKg} кг
            </SettingsRow>
          </dl>
          <Link
            href="/onboarding"
            className="-mx-2 mb-2 flex h-12 items-center justify-between rounded-md px-2 font-bold transition-colors duration-[var(--duration-micro)] hover:bg-surface-2"
          >
            Змінити профіль
            <ChevronRight size={20} aria-hidden />
          </Link>
        </section>
      ) : null}

      <NotificationsPanel me={me.data} />

      <button
        type="button"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className="card flex items-center gap-3 p-4 text-left font-bold text-danger transition-transform duration-[var(--duration-micro)] hover:bg-danger-soft active:scale-[0.98] disabled:opacity-45"
      >
        <IconTile icon={LogOut} tone="danger" size="sm" />
        {logout.isPending ? "Виходимо…" : "Вийти з акаунта"}
      </button>
    </div>
  );
}
