import type { MealSlot, Profile } from "./schemas";

const ACTIVITY_FACTOR: Record<Profile["activity"], number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725,
};

const GOAL_FACTOR: Record<Profile["goal"], number> = { lose: 0.85, maintain: 1, gain: 1.1 };
const MIN_KCAL: Record<Profile["sex"], number> = { female: 1200, male: 1500 };

type Body = Pick<Profile, "sex" | "age" | "heightCm" | "weightKg" | "activity" | "goal">;

/** Базовий обмін за формулою Міффліна — Сан Жеора. */
export function bmr(p: Body): number {
  const base = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age;
  return p.sex === "male" ? base + 5 : base - 161;
}

/** Рекомендована калорійність з урахуванням активності й мети, округлена до 50 ккал. */
export function recommendedKcal(p: Body): number {
  const raw = bmr(p) * ACTIVITY_FACTOR[p.activity] * GOAL_FACTOR[p.goal];
  return Math.max(MIN_KCAL[p.sex], Math.round(raw / 50) * 50);
}

export function targetKcal(p: Profile): number {
  return p.customKcal ?? recommendedKcal(p);
}

/** Ціль по білку: 1,6 г/кг при схудненні чи наборі, 1,2 г/кг на підтримці. */
export function targetProteinG(p: Pick<Profile, "weightKg" | "goal">): number {
  return Math.round(p.weightKg * (p.goal === "maintain" ? 1.2 : 1.6));
}

/**
 * Коридори БЖВ на день. Білок: від цілі до ~2 г/кг — більше не дає користі й витісняє вуглеводи.
 * Жири: 20–32 % енергії (норма ВООЗ/EFSA — 20–35 %). Вуглеводи — решта (~45–60 %).
 */
export type MacroTargets = { proteinMinG: number; proteinMaxG: number; fatMinPct: number; fatMaxPct: number };

export function macroTargets(p: Pick<Profile, "weightKg" | "goal">): MacroTargets {
  const target = targetProteinG(p);
  return {
    proteinMinG: Math.round(target * 0.9),
    proteinMaxG: Math.round(p.weightKg * (p.goal === "maintain" ? 1.6 : 2.0)),
    fatMinPct: 20,
    fatMaxPct: 32,
  };
}

/** Штраф за вихід БЖВ за коридори (0 — усе в нормі). Використовується і для дня, і для окремого прийому. */
export function macroPenalty(
  t: { kcal: number; protein_g: number; fat_g: number },
  m: MacroTargets,
  share = 1,
): number {
  if (t.kcal <= 0) return 0;
  const pMin = m.proteinMinG * share;
  const pMax = m.proteinMaxG * share;
  const ref = Math.max(1, (pMin + pMax) / 2);
  let penalty = 0;
  if (t.protein_g < pMin) penalty += ((pMin - t.protein_g) / ref) * 3;
  if (t.protein_g > pMax) penalty += ((t.protein_g - pMax) / ref) * 3;
  const fatPct = ((t.fat_g * 9) / t.kcal) * 100;
  if (fatPct > m.fatMaxPct) penalty += ((fatPct - m.fatMaxPct) / 10) * 3;
  if (fatPct < m.fatMinPct) penalty += ((m.fatMinPct - fatPct) / 10) * 1.5;
  return penalty;
}

/** Частки калорійності по прийомах їжі. */
export function slotShares(mealsPerDay: 3 | 4): Array<{ slot: MealSlot; share: number }> {
  return mealsPerDay === 4
    ? [
        { slot: "breakfast", share: 0.25 },
        { slot: "lunch", share: 0.35 },
        { slot: "dinner", share: 0.25 },
        { slot: "snack", share: 0.15 },
      ]
    : [
        { slot: "breakfast", share: 0.3 },
        { slot: "lunch", share: 0.4 },
        { slot: "dinner", share: 0.3 },
      ];
}
