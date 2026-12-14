import type { Cuisine, Dislike } from "@/lib/domain/preferences";
import type { Allergen, Diet, Profile } from "@/lib/domain/schemas";

export type Option<V> = { value: V; label: string; hint?: string };

export const SEX_OPTIONS: Option<Profile["sex"]>[] = [
  { value: "female", label: "Жінка" },
  { value: "male", label: "Чоловік" },
];

export const ACTIVITY_OPTIONS: Option<Profile["activity"]>[] = [
  { value: "sedentary", label: "Мінімальна", hint: "Сидяча робота, мало руху" },
  { value: "light", label: "Легка", hint: "Прогулянки або 1–3 тренування на тиждень" },
  { value: "moderate", label: "Середня", hint: "3–5 тренувань на тиждень" },
  { value: "high", label: "Висока", hint: "Щоденні тренування або фізична робота" },
];

export const GOAL_OPTIONS: Option<Profile["goal"]>[] = [
  { value: "lose", label: "Схуднути", hint: "−15% від норми" },
  { value: "maintain", label: "Тримати вагу" },
  { value: "gain", label: "Набрати м'язи", hint: "+10% від норми" },
];

export const MEALS_OPTIONS: Option<Profile["mealsPerDay"]>[] = [
  { value: 3, label: "3 прийоми" },
  { value: 4, label: "3 + перекус" },
];

export const DIET_OPTIONS: Option<Diet>[] = [
  { value: "any", label: "Їм усе" },
  { value: "pescatarian", label: "Без м'яса", hint: "Риба можна" },
  { value: "vegetarian", label: "Вегетаріанське" },
  { value: "vegan", label: "Веганське" },
];

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  milk: "Молочне",
  egg: "Яйця",
  fish: "Риба",
  shellfish: "Морепродукти",
  nuts: "Горіхи",
  peanuts: "Арахіс",
  gluten: "Глютен",
  soy: "Соя",
  sesame: "Кунжут",
  celery: "Селера",
  mustard: "Гірчиця",
};

export const CUISINE_LABELS: Record<Cuisine, string> = {
  ukrainian: "Українська",
  european: "Європейська",
  italian: "Італійська",
  asian: "Азійська",
  georgian: "Грузинська",
  mexican: "Мексиканська",
  middle_east: "Близькосхідна",
  modern: "Сучасна / боули",
};

export const DISLIKE_LABELS: Record<Dislike, string> = {
  fish: "Риба",
  seafood: "Морепродукти",
  offal: "Печінка",
  mushrooms: "Гриби",
  legumes: "Бобові",
  pork: "Свинина",
  beef: "Яловичина",
  spicy: "Гостре",
  cottage: "Кисломолочний сир",
};
