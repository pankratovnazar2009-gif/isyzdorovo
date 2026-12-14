import { create } from "zustand";
import type { PickMealsCount } from "@/lib/domain/picker";

export type KcalMode = "left" | "custom";
export const TIME_OPTIONS = [10, 20, 40, 0] as const; // 0 — не важливо
export type TimeOption = (typeof TIME_OPTIONS)[number];

type PickState = {
  kcalMode: KcalMode;
  customKcal: number;
  meals: PickMealsCount;
  maxTime: TimeOption;
  /** Година першого прийому; null — «зараз» (бере поточну годину пристрою). */
  startHour: number | null;
  shuffle: number;
  set: (patch: Partial<Omit<PickState, "set" | "reshuffle" | "consumeFirst">>) => void;
  reshuffle: () => void;
  /** Перший прийом з'їдено: лишаються наступні, і починаємо з години другого. */
  consumeFirst: (nextHour: number | null) => void;
};

/** UI-стан екрана «Підібрати»: зберігається, поки відкритий застосунок. */
export const usePickStore = create<PickState>((set) => ({
  kcalMode: "left", // «Своя кількість» прибрали з екрана разом із калоріями
  customKcal: 500,
  meals: 1,
  maxTime: 0,
  startHour: null,
  shuffle: 0,
  set: (patch) => set({ ...patch, shuffle: 0 }),
  reshuffle: () => set((s) => ({ shuffle: s.shuffle + 1 })),
  consumeFirst: (nextHour) =>
    set((s) => (s.meals > 1 ? { meals: (s.meals - 1) as PickMealsCount, startHour: nextHour, shuffle: 0 } : { shuffle: 0 })),
}));
