// Рахує КБЖВ на порцію, дієти, алергени, джерело білка і теги для кожного рецепта.
// Запуск: node scripts/build-recipes.mjs
// Вхід:  data/ingredients.json, data/recipes.json
// Вихід: data/recipes.computed.json, docs/recipes-overview.md
// Код виходу 1, якщо є помилки (невідомий інгредієнт, дубль id тощо).

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readJson = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const { ingredients } = readJson("data/ingredients.json");
const { recipes } = readJson("data/recipes.json");

const MEALS = ["breakfast", "lunch", "dinner", "snack"];
const MEAL_UK = { breakfast: "Сніданок", lunch: "Обід", dinner: "Вечеря", snack: "Перекус" };

// Ліміти «легкої» страви за прийомом їжі (ккал на порцію).
const LOW_CAL_LIMIT = { breakfast: 400, lunch: 500, dinner: 450, snack: 200 };
// «Високобілкова»: мінімум білка на порцію і мінімальна частка енергії з білка.
const HIGH_PROTEIN_MIN_G = { breakfast: 25, lunch: 25, dinner: 25, snack: 15 };
const HIGH_PROTEIN_MIN_SHARE = 0.25;

// Групи, які вважаються «джерелом білка» страви.
const PROTEIN_GROUPS = new Set(["chicken", "turkey", "beef", "pork", "fish", "seafood", "eggs", "dairy", "legumes", "soy"]);

// Ілюстрація страви: який посуд і які продукти намалювати (від найважчого за вагою).
const ART_KIND = {
  egg: "egg", egg_white: "egg",
  chicken_breast: "meat_light", turkey_breast: "meat_light", chicken_thigh: "meat", pork_tenderloin: "meat",
  beef_lean: "meat_dark", chicken_liver: "meat_dark", chicken_mince: "patty", turkey_mince: "patty", beef_mince: "mince",
  cod: "fish_white", hake: "fish_white", pollock: "fish_white", salmon: "fish_red", trout: "fish_red", smoked_salmon: "fish_red",
  herring_salted: "fish_silver", tuna_canned: "fish_flake", shrimp: "shrimp", squid: "rings",
  cottage_2: "curd", cottage_5: "curd", greek_yogurt: "cream", kefir_1: "cream", milk_1_5: "cream", sour_cream_15: "cream",
  feta: "cheese", cheese_hard: "cheese", parmesan: "cheese", tofu: "tofu",
  chickpeas_cooked: "beans_light", kidney_beans_cooked: "beans", lentils_red: "lentils", peas_split: "lentils",
  buckwheat: "buckwheat", rice: "grain", quinoa: "grain", bulgur: "grain", millet: "grain", pearl_barley: "grain", oats: "oats",
  pasta_wholegrain: "pasta", pasta_regular: "pasta", bread_wholegrain: "bread", bread_rye: "bread", lavash: "bread", flour_wheat: "pancake",
  potato: "potato", broccoli: "broccoli", cauliflower: "cauliflower", zucchini: "zucchini", cucumber: "cucumber", pickles: "cucumber",
  bell_pepper: "pepper", tomato: "tomato", tomato_canned: "tomato", tomato_paste: "tomato", carrot: "carrot", onion: "onion",
  spinach: "greens", lettuce: "greens", herbs: "greens", celery: "greens", cabbage: "cabbage", sauerkraut: "cabbage",
  mushrooms: "mushroom", green_beans: "green_beans", eggplant: "eggplant", beetroot: "beet", beetroot_cooked: "beet",
  pumpkin: "pumpkin", avocado: "avocado", green_peas: "peas", apple: "apple", banana: "banana", orange: "orange",
  blueberry: "berries_blue", strawberry: "berries_red", raisins: "raisins", walnuts: "nuts", almonds: "nuts", peanut_butter: "nuts",
  chia: "seeds", sesame: "seeds", cocoa: "cocoa", honey: "honey",
};
const ART_VISIBLE_MIN_G = 8;
function artFor(r) {
  const name = r.name.toLowerCase();
  const byKind = new Map();
  for (const it of r.ingredients ?? []) {
    const kind = ART_KIND[it.id];
    if (!kind || !it.g || it.g < ART_VISIBLE_MIN_G) continue;
    byKind.set(kind, (byKind.get(kind) ?? 0) + it.g);
  }
  const items = [...byKind.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k);
  // Посуд: суп і напої — за назвою; миска — коли основа страви «ложкова» (каша, сир, йогурт).
  const vessel = /суп|борщ|капусняк|юшк/.test(name) ? "soup"
    : /смузі|кефір з|коктейл/.test(name) ? "glass"
    : /сирник|млинц|оладк|котлет|деруни|запіканк|вареник|панкейк/.test(name) ? "plate"
    : ["cream", "curd"].includes(items[0]) || /каша|вівсянк|пудинг|гречка з молоком/.test(name) ? "bowl" : "plate";
  const broth = /борщ/.test(name) && !/зелен/.test(name) ? "red" : /зелен/.test(name) ? "green" : "gold";
  return { vessel, items, ...(vessel === "soup" ? { broth } : {}) };
}

// Має збігатися з CUISINES у web/src/lib/domain/preferences.ts
const CUISINES = ["ukrainian", "european", "italian", "asian", "georgian", "mexican", "middle_east", "modern"];

const errors = [];
const warnings = [];

// ---------- інгредієнти ----------
const byId = new Map();
for (const ing of ingredients) {
  if (byId.has(ing.id)) errors.push(`Дубль інгредієнта: ${ing.id}`);
  byId.set(ing.id, ing);
  if (ing.cat === "spice") continue;
  for (const k of ["kcal", "p", "f", "c", "fiber"]) {
    if (typeof ing[k] !== "number" || ing[k] < 0) errors.push(`Інгредієнт ${ing.id}: поле ${k} некоректне`);
  }
  if (ing.p + ing.f + ing.c > 100.5) errors.push(`Інгредієнт ${ing.id}: Б+Ж+В > 100 г`);
  // Перевірка енергії за Атвотером (клітковина ~2 ккал/г). Лише для калорійних продуктів.
  if (ing.kcal >= 60) {
    const est = 4 * ing.p + 9 * ing.f + 4 * (ing.c - ing.fiber) + 2 * ing.fiber;
    const diff = Math.abs(est - ing.kcal) / ing.kcal;
    if (diff > 0.12 && !ing.energy_note) {
      warnings.push(`Інгредієнт ${ing.id}: ккал ${ing.kcal}, а за БЖВ виходить ~${est.toFixed(0)} (${(diff * 100).toFixed(0)}%)`);
    }
  }
}

// ---------- рецепти ----------
const r1 = (x) => Math.round(x * 10) / 10;
const seen = new Set();
const computed = [];

for (const r of recipes) {
  const where = `Рецепт ${r.id ?? "(без id)"}`;
  if (!r.id || !r.name) { errors.push(`${where}: немає id або назви`); continue; }
  if (seen.has(r.id)) errors.push(`${where}: дубль id`);
  seen.add(r.id);
  if (!Array.isArray(r.meal) || r.meal.length === 0 || r.meal.some((m) => !MEALS.includes(m))) {
    errors.push(`${where}: meal має бути з ${MEALS.join(", ")}`);
    continue;
  }
  if (!Number.isInteger(r.servings) || r.servings < 1) errors.push(`${where}: servings має бути цілим ≥ 1`);
  if (!Array.isArray(r.steps) || r.steps.length === 0) errors.push(`${where}: немає кроків`);

  const tot = { kcal: 0, p: 0, f: 0, c: 0, fiber: 0, weight: 0 };
  const proteinByGroup = {};
  const animals = new Set();
  const allergens = new Set();
  let lactose = false;
  const lines = [];

  for (const it of r.ingredients ?? []) {
    const ing = byId.get(it.id);
    if (!ing) { errors.push(`${where}: невідомий інгредієнт "${it.id}"`); continue; }
    const toTaste = it.g === undefined;
    if (!toTaste && (typeof it.g !== "number" || it.g <= 0)) { errors.push(`${where}: ${it.id} — некоректна вага`); continue; }
    if (!toTaste && ing.cat === "spice") warnings.push(`${where}: спеція ${it.id} має вагу — у КБЖВ не враховується`);
    if (toTaste && ing.cat !== "spice") errors.push(`${where}: ${it.id} без ваги, а це не спеція`);

    lines.push({ id: ing.id, name: ing.name, g: toTaste ? null : it.g, to_taste: toTaste, ...(ing.piece_g && !toTaste ? { pieces: r1(it.g / ing.piece_g) } : {}) });

    if (toTaste || ing.cat === "spice") continue;
    const k = it.g / 100;
    tot.kcal += ing.kcal * k; tot.p += ing.p * k; tot.f += ing.f * k; tot.c += ing.c * k; tot.fiber += ing.fiber * k;
    tot.weight += it.g;
    if (ing.animal) animals.add(ing.animal);
    if (ing.lactose) lactose = true;
    for (const a of ing.allergens ?? []) allergens.add(a);
    proteinByGroup[ing.group] = (proteinByGroup[ing.group] ?? 0) + ing.p * k;
  }

  const s = r.servings || 1;
  const per = {
    kcal: Math.round(tot.kcal / s),
    protein_g: r1(tot.p / s),
    fat_g: r1(tot.f / s),
    carbs_g: r1(tot.c / s),
    fiber_g: r1(tot.fiber / s),
    raw_weight_g: Math.round(tot.weight / s),
  };
  const proteinShare = per.kcal ? (per.protein_g * 4) / per.kcal : 0;

  // Джерело білка — група з найбільшим внеском серед «білкових» груп.
  const ranked = Object.entries(proteinByGroup).filter(([g]) => PROTEIN_GROUPS.has(g)).sort((a, b) => b[1] - a[1]);
  const protein_source = ranked.length ? ranked[0][0] : "plant_mix";
  const secondary = ranked.slice(1).filter(([, v]) => v / s >= 5).map(([g]) => g);

  const diet = [];
  const hasMeat = animals.has("meat");
  const hasFish = animals.has("fish") || animals.has("seafood");
  if (animals.size === 0) diet.push("vegan");
  if (!hasMeat && !hasFish) diet.push("vegetarian");
  if (!hasMeat) diet.push("pescatarian");
  if (!lactose) diet.push("lactose_free");
  if (!CUISINES.includes(r.cuisine)) errors.push(`${where}: cuisine має бути з ${CUISINES.join(", ")}`);

  const primary = r.meal[0];
  const tags = [];
  if (per.kcal <= LOW_CAL_LIMIT[primary]) tags.push("low_cal");
  if (per.protein_g >= HIGH_PROTEIN_MIN_G[primary] && proteinShare >= HIGH_PROTEIN_MIN_SHARE) tags.push("high_protein");
  if ((r.time_min ?? 99) <= 15) tags.push("quick");
  if (s >= 3) tags.push("meal_prep");
  if (per.fiber_g >= 8) tags.push("high_fiber");


  computed.push({
    id: r.id,
    name: r.name,
    meal: r.meal,
    servings: s,
    time_min: r.time_min ?? null,
    difficulty: r.difficulty ?? null,
    per_serving: { ...per, protein_energy_pct: Math.round(proteinShare * 100), protein_per_100kcal: per.kcal ? r1((per.protein_g / per.kcal) * 100) : 0 },
    protein_source,
    secondary_protein: secondary,
    diet,
    cuisine: r.cuisine,
    allergens: [...allergens].sort(),
    tags,
    ingredients: lines,
    steps: r.steps,
    art: artFor(r),
  });
}

// ---------- вихід ----------
writeFileSync(join(root, "data/recipes.computed.json"), JSON.stringify({ generated_by: "scripts/build-recipes.mjs", count: computed.length, recipes: computed }, null, 2) + "\n");

const md = [];
md.push("# Огляд бази рецептів", "", `Згенеровано скриптом \`scripts/build-recipes.mjs\`. Рецептів: **${computed.length}**. КБЖВ — на 1 порцію.`, "");
md.push("Теги: `low_cal` — легка для свого прийому їжі; `high_protein` — багато білка; `quick` — до 15 хв; `meal_prep` — готується на кілька днів; `high_fiber` — 8+ г клітковини.", "");
for (const m of MEALS) {
  const list = computed.filter((r) => r.meal[0] === m).sort((a, b) => a.per_serving.kcal - b.per_serving.kcal);
  md.push(`## ${MEAL_UK[m]} (${list.length})`, "", "| Страва | Ккал | Б | Ж | В | Білок | Час | Теги |", "|---|---:|---:|---:|---:|---|---:|---|");
  for (const r of list) {
    const p = r.per_serving;
    md.push(`| ${r.name} | ${p.kcal} | ${p.protein_g} | ${p.fat_g} | ${p.carbs_g} | ${r.protein_source} | ${r.time_min ?? "—"} хв | ${r.tags.join(", ")} |`);
  }
  md.push("");
}
mkdirSync(join(root, "docs"), { recursive: true });
writeFileSync(join(root, "docs/recipes-overview.md"), md.join("\n"));

// ---------- звіт у консоль ----------
const count = (fn) => computed.reduce((acc, r) => { for (const k of [].concat(fn(r))) acc[k] = (acc[k] ?? 0) + 1; return acc; }, {});
console.log(`Рецептів: ${computed.length}`);
console.log("За основним прийомом їжі:", count((r) => r.meal[0]));
console.log("Підходить для (усі прийоми):", count((r) => r.meal));
console.log("Джерело білка:", count((r) => r.protein_source));
console.log("Теги:", count((r) => r.tags));
console.log("Дієти:", count((r) => r.diet));
for (const w of warnings) console.warn("УВАГА:", w);
for (const e of errors) console.error("ПОМИЛКА:", e);
if (errors.length) process.exit(1);
