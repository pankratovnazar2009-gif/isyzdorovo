import type { MealSlot } from "@/lib/domain/schemas";

export const SLOT_UK: Record<MealSlot, string> = {
  breakfast: "Сніданок",
  lunch: "Обід",
  dinner: "Вечеря",
  snack: "Перекус",
};

const PROTEIN_SOURCE_UK: Record<string, string> = {
  chicken: "курка",
  turkey: "індичка",
  beef: "яловичина",
  pork: "свинина",
  fish: "риба",
  seafood: "морепродукти",
  eggs: "яйця",
  dairy: "кисломолочне",
  legumes: "бобові",
  soy: "тофу",
  plant_mix: "рослинне",
};

export function proteinSourceUk(source: string): string {
  return PROTEIN_SOURCE_UK[source] ?? source;
}

const nf = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 });
export const fmtKcal = (n: number) => nf.format(n);

export function fmtPortion(p: number): string {
  return `×${String(p).replace(".", ",")}`;
}

export function fmtDayLabel(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y ?? 2000, (m ?? 1) - 1, d ?? 1);
  return new Intl.DateTimeFormat("uk-UA", { weekday: "long", day: "numeric", month: "long" }).format(date);
}
