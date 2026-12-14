import { z } from "zod";
import { CUISINES, DISLIKES } from "./preferences";

// ---------- Рецепти (дані з data/recipes.computed.json) ----------
export const MEAL_SLOTS = ["breakfast", "lunch", "dinner", "snack"] as const;
export const mealSlotSchema = z.enum(MEAL_SLOTS);
export type MealSlot = z.infer<typeof mealSlotSchema>;

export const DIETS = ["any", "pescatarian", "vegetarian", "vegan"] as const;
export const dietSchema = z.enum(DIETS);
export type Diet = z.infer<typeof dietSchema>;

export const ALLERGENS = ["milk", "egg", "fish", "shellfish", "nuts", "peanuts", "gluten", "soy", "sesame", "celery", "mustard"] as const;
export const allergenSchema = z.enum(ALLERGENS);
export type Allergen = z.infer<typeof allergenSchema>;

export const recipeSchema = z.object({
  id: z.string(),
  name: z.string(),
  meal: z.array(mealSlotSchema).min(1),
  servings: z.number().int().positive(),
  time_min: z.number().nullable(),
  difficulty: z.string().nullable(),
  per_serving: z.object({
    kcal: z.number(),
    protein_g: z.number(),
    fat_g: z.number(),
    carbs_g: z.number(),
    fiber_g: z.number(),
    raw_weight_g: z.number(),
    protein_energy_pct: z.number(),
    protein_per_100kcal: z.number(),
  }),
  protein_source: z.string(),
  secondary_protein: z.array(z.string()),
  diet: z.array(z.enum(["vegan", "vegetarian", "pescatarian", "lactose_free"])),
  cuisine: z.enum(CUISINES).default("modern"),
  allergens: z.array(allergenSchema),
  tags: z.array(z.string()),
  ingredients: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      g: z.number().nullable(),
      to_taste: z.boolean(),
      pieces: z.number().optional(),
    }),
  ),
  steps: z.array(z.string()).min(1),
  art: z
    .object({
      vessel: z.enum(["plate", "bowl", "soup", "glass"]),
      items: z.array(z.string()),
      broth: z.enum(["red", "gold", "green"]).optional(),
    })
    .optional(),
});
export type Recipe = z.infer<typeof recipeSchema>;

// ---------- Профіль ----------
export const SEXES = ["female", "male"] as const;
export const ACTIVITY = ["sedentary", "light", "moderate", "high"] as const;
export const GOALS = ["lose", "maintain", "gain"] as const;

export const profileSchema = z.object({
  name: z.string().trim().max(40).optional(),
  sex: z.enum(SEXES, { error: "Обери стать" }),
  age: z.number({ error: "Вкажи вік числом" }).int("Ціле число").min(14, "Від 14 років").max(90, "До 90 років"),
  heightCm: z.number({ error: "Вкажи зріст у см" }).min(130, "Від 130 см").max(220, "До 220 см"),
  weightKg: z.number({ error: "Вкажи вагу в кг" }).min(35, "Від 35 кг").max(250, "До 250 кг"),
  activity: z.enum(ACTIVITY, { error: "Обери рівень активності" }),
  goal: z.enum(GOALS, { error: "Обери мету" }),
  mealsPerDay: z.union([z.literal(3), z.literal(4)]),
  diet: dietSchema,
  excludeAllergens: z.array(allergenSchema),
  lactoseFree: z.boolean(),
  /** Улюблені кухні: їх страви частіше потрапляють у меню. Порожньо — без пріоритету. */
  cuisines: z.array(z.enum(CUISINES)),
  /** Чого людина не їсть — такі страви не пропонуємо зовсім. */
  dislikes: z.array(z.enum(DISLIKES)),
  // null — рахуємо автоматично; число — користувач задав свою калорійність
  customKcal: z.number({ error: "Вкажи число" }).int().min(1200, "Мінімум 1200 ккал").max(4500, "Максимум 4500 ккал").nullable(),
});
export type Profile = z.infer<typeof profileSchema>;

/** Профіль у базі: поля, додані пізніше, мають значення за замовчуванням — старі записи читаються. */
export const storedProfileSchema = profileSchema.extend({
  lactoseFree: z.boolean().default(false),
  cuisines: profileSchema.shape.cuisines.default([]),
  dislikes: profileSchema.shape.dislikes.default([]),
});

// ---------- Сповіщення ----------
export const pushSubscriptionSchema = z.object({
  endpoint: z.url(),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({ p256dh: z.string(), auth: z.string() }),
});
export type PushSubscriptionData = z.infer<typeof pushSubscriptionSchema>;

export const notifySettingsSchema = z.object({
  enabled: z.boolean(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Формат ГГ:ХХ"),
  timeZone: z.string().min(1),
});
export type NotifySettings = z.infer<typeof notifySettingsSchema>;

// ---------- Користувач і меню ----------
export const userSchema = z.object({
  id: z.string(),
  phone: z.string(),
  createdAt: z.string(),
  profile: storedProfileSchema.nullable(),
  notify: notifySettingsSchema,
  pushSubscriptions: z.array(pushSubscriptionSchema),
  lastNotifiedDate: z.string().nullable(),
});
export type User = z.infer<typeof userSchema>;

export const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const plannedMealSchema = z.object({
  slot: mealSlotSchema,
  recipeId: z.string(),
  portion: z.number().positive(), // множник порції рецепта
  done: z.boolean(),
});
export type PlannedMeal = z.infer<typeof plannedMealSchema>;

/** КБЖВ на 100 г — так їх пишуть на етикетках і так зберігаємо продукти. */
export const per100Schema = z.object({
  kcal: z.number().min(0).max(950),
  protein_g: z.number().min(0).max(100),
  fat_g: z.number().min(0).max(100),
  carbs_g: z.number().min(0).max(100),
});
export type Per100 = z.infer<typeof per100Schema>;

export const FOOD_SOURCES = ["manual", "barcode", "photo"] as const;

/**
 * Їжа поза меню. «recipe» — страва з нашої бази (з «Підібрати» чи «Як учора»),
 * «food» — будь-що інше: вписане вручну, відскановане за штрихкодом або розпізнане на фото.
 */
export const extraMealSchema = z.preprocess(
  (v) => (v && typeof v === "object" && !("kind" in v) ? { ...v, kind: "recipe" } : v), // записи до появи «kind»
  z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("recipe"), id: z.string(), recipeId: z.string(), portion: z.number().positive(), at: z.string() }),
    z.object({
      kind: z.literal("food"),
      id: z.string(),
      name: z.string().trim().min(1).max(80),
      /** Вага і КБЖВ необов'язкові: людина може записати просто «піца в кафе». */
      grams: z.number().positive().max(3000).optional(),
      per100: per100Schema.optional(),
      source: z.enum(FOOD_SOURCES),
      barcode: z.string().optional(),
      at: z.string(),
    }),
  ]),
);
export type ExtraMeal = z.infer<typeof extraMealSchema>;

/** Продукт зі штрихкодом: з Open Food Facts або доданий користувачами — спільна база для всіх. */
export const productSchema = z.object({
  barcode: z.string().regex(/^\d{6,14}$/),
  name: z.string().trim().min(1).max(80),
  brand: z.string().max(60).optional(),
  per100: per100Schema,
  servingG: z.number().positive().max(2000).optional(),
  source: z.enum(["openfoodfacts", "user"]),
  addedAt: z.string(),
});
export type Product = z.infer<typeof productSchema>;

export const dayPlanSchema = z.object({
  userId: z.string(),
  date: isoDateSchema,
  targetKcal: z.number(),
  meals: z.array(plannedMealSchema),
  extras: z.array(extraMealSchema).default([]),
  swaps: z.number().int(),
  /** Версія алгоритму, що склав меню: старіші неторкані меню перескладаються (див. PLANNER_VERSION). */
  v: z.number().int().default(1),
});
export type DayPlan = z.infer<typeof dayPlanSchema>;

export const sessionSchema = z.object({ token: z.string(), userId: z.string(), createdAt: z.string() });

export const dbSchema = z.object({
  users: z.array(userSchema),
  sessions: z.array(sessionSchema),
  plans: z.array(dayPlanSchema),
  products: z.array(productSchema).default([]),
});
export type Db = z.infer<typeof dbSchema>;
