// Перераховує базу рецептів (../scripts/build-recipes.mjs) і копіює результат у застосунок.
import { execFileSync } from "node:child_process";
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const root = join(web, "..");
execFileSync(process.execPath, [join(root, "scripts", "build-recipes.mjs")], { stdio: "inherit" });
copyFileSync(join(root, "data", "recipes.computed.json"), join(web, "src", "data", "recipes.json"));
// Продукти з КБЖВ на 100 г (без спецій) — для ручного запису з'їденого.
const { ingredients } = JSON.parse(readFileSync(join(root, "data", "ingredients.json"), "utf8"));
const foods = ingredients
  .filter((i) => i.cat !== "spice" && typeof i.kcal === "number")
  .map((i) => ({ id: i.id, name: i.name, per100: { kcal: i.kcal, protein_g: i.p, fat_g: i.f, carbs_g: i.c }, ...(i.piece_g ? { pieceG: i.piece_g } : {}) }));
writeFileSync(join(web, "src", "data", "foods.json"), JSON.stringify({ foods }, null, 1) + "\n");
console.log(`Скопійовано в web/src/data/recipes.json і foods.json (${foods.length} продуктів)`);
