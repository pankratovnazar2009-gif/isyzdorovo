import { z } from "zod";
import { FOOD_SOURCES, mealSlotSchema, notifySettingsSchema, per100Schema, profileSchema } from "@/lib/domain/schemas";

// Схеми відповідей API. Клієнт парсить кожну відповідь через них — сервер і клієнт не можуть розійтися мовчки.

const macrosSchema = z.object({
  kcal: z.number(),
  protein_g: z.number(),
  fat_g: z.number(),
  carbs_g: z.number(),
});
export type Macros = z.infer<typeof macrosSchema>;

export const mealViewSchema = macrosSchema.extend({
  slot: mealSlotSchema,
  recipeId: z.string(),
  name: z.string(),
  portion: z.number(),
  done: z.boolean(),
  timeMin: z.number().nullable(),
  proteinSource: z.string(),
});
export type MealView = z.infer<typeof mealViewSchema>;

export const extraViewSchema = macrosSchema.extend({
  id: z.string(),
  kind: z.enum(["recipe", "food"]),
  source: z.enum(["recipe", ...FOOD_SOURCES]),
  recipeId: z.string().nullable(),
  name: z.string(),
  portion: z.number().nullable(),
  grams: z.number().nullable(),
});
export type ExtraView = z.infer<typeof extraViewSchema>;

export const planViewSchema = z.object({
  date: z.string(),
  targetKcal: z.number(),
  targetProteinG: z.number(),
  /** Нормальні межі БЖВ: білок у грамах, жири у % енергії. */
  macroRange: z.object({ proteinMinG: z.number(), proteinMaxG: z.number(), fatMinPct: z.number(), fatMaxPct: z.number() }),
  meals: z.array(mealViewSchema),
  missingSlots: z.array(mealSlotSchema),
  totals: macrosSchema,
  extras: z.array(extraViewSchema),
  /** З'їдено сьогодні: позначене з меню + поза меню. */
  eaten: macrosSchema,
  eatenKcal: z.number(),
  /** Вчорашні страви по прийомах (лише ті, що відрізняються від сьогоднішніх) — для «Як учора». */
  yesterday: z.array(z.object({ slot: mealSlotSchema, recipeId: z.string(), name: z.string() })),
  /** Людина ще не обрала улюблені кухні й нелюбе — показуємо підказку. */
  needsTastes: z.boolean(),
});
export type PlanView = z.infer<typeof planViewSchema>;

export const meViewSchema = z.object({
  phone: z.string(),
  profile: profileSchema.nullable(),
  recommendedKcal: z.number().nullable(),
  targetKcal: z.number().nullable(),
  notify: notifySettingsSchema,
  pushDevices: z.number().int(),
});
export type MeView = z.infer<typeof meViewSchema>;

export const pickOptionViewSchema = macrosSchema.extend({
  recipeId: z.string(),
  name: z.string(),
  portion: z.number(),
  timeMin: z.number().nullable(),
  proteinSource: z.string(),
});
export type PickOptionView = z.infer<typeof pickOptionViewSchema>;

export const pickViewSchema = z.object({
  budgetKcal: z.number(),
  remainingKcal: z.number(),
  groups: z.array(
    z.object({ hour: z.number(), slot: mealSlotSchema, kcal: z.number(), options: z.array(pickOptionViewSchema) }),
  ),
});
export type PickView = z.infer<typeof pickViewSchema>;

export const apiErrorSchema = z.object({ error: z.string() });

// Тіла запитів
export const loginBodySchema = z.object({ phone: z.string().min(1, "Введи номер телефону") });
export const swapBodySchema = z.object({ date: z.string(), slot: mealSlotSchema });
export const doneBodySchema = z.object({ date: z.string(), slot: mealSlotSchema, done: z.boolean() });
export const foodEntrySchema = z.object({
  name: z.string().trim().min(1, "Вкажи назву").max(80),
  grams: z.number().positive("Більше 0").max(3000, "Забагато").optional(),
  per100: per100Schema.optional(),
  source: z.enum(FOOD_SOURCES),
  barcode: z.string().regex(/^\d{6,14}$/).optional(),
});
export type FoodEntry = z.infer<typeof foodEntrySchema>;
export const extraAddBodySchema = z.union([
  z.object({ date: z.string(), recipeId: z.string().min(1), portion: z.number().min(0.25).max(3) }),
  z.object({ date: z.string(), food: foodEntrySchema }),
]);
export const repeatBodySchema = z.object({ date: z.string(), slot: mealSlotSchema });
export const extraRemoveBodySchema = z.object({ date: z.string(), id: z.string().min(1) });

// ---------- Журнал їжі ----------
/** Продукт з КБЖВ на 100 г: з нашої бази інгредієнтів або зі штрихкодом. */
export const foodOptionSchema = z.object({
  key: z.string(),
  name: z.string(),
  brand: z.string().optional(),
  per100: per100Schema,
  defaultGrams: z.number().positive(),
  barcode: z.string().optional(),
});
export type FoodOption = z.infer<typeof foodOptionSchema>;
export const foodSearchViewSchema = z.object({ items: z.array(foodOptionSchema) });
export const barcodeViewSchema = z.object({ found: z.boolean(), item: foodOptionSchema.nullable() });

/** Що можна повторити одним дотиком: страва з бази або записана їжа. */
export const quickItemSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("recipe"), key: z.string(), recipeId: z.string(), name: z.string(), portion: z.number(), kcal: z.number(), times: z.number() }),
  z.object({ kind: z.literal("food"), key: z.string(), food: foodEntrySchema, kcal: z.number(), times: z.number() }),
]);
export type QuickItem = z.infer<typeof quickItemSchema>;
export const suggestionsViewSchema = z.object({ yesterday: z.array(quickItemSchema), usual: z.array(quickItemSchema) });
export type SuggestionsView = z.infer<typeof suggestionsViewSchema>;

/** Результат розпізнавання фото: оцінка, яку людина перевіряє й править перед записом. */
export const recognizedItemSchema = z.object({
  name: z.string(),
  grams: z.number().positive(),
  per100: per100Schema,
});
export const recognizeViewSchema = z.object({ items: z.array(recognizedItemSchema), note: z.string().nullable() });
export type RecognizeView = z.infer<typeof recognizeViewSchema>;

// ---------- Планування наперед ----------
export const weekViewSchema = z.object({ days: z.array(planViewSchema) });
export type WeekView = z.infer<typeof weekViewSchema>;
export const mealOptionsViewSchema = z.object({
  items: z.array(z.object({ recipeId: z.string(), name: z.string(), portion: z.number(), timeMin: z.number().nullable(), cuisine: z.string() })),
});
export type MealOptionsView = z.infer<typeof mealOptionsViewSchema>;
export const setMealBodySchema = z.object({ date: z.string(), slot: mealSlotSchema, recipeId: z.string().min(1) });
