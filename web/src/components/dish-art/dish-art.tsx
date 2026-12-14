import { rng } from "@/lib/domain/planner";
import type { Recipe } from "@/lib/domain/schemas";
import { drawItem } from "./shapes";

type Art = NonNullable<Recipe["art"]>;
const FALLBACK: Art = { vessel: "plate", items: [] };
const BROTH = { red: "broth-red", gold: "broth-gold", green: "broth-green" } as const;

/** Розкладка купок на тарілці (x, y, радіус) — найважчий продукт займає найбільший сектор, як гарнір. */
const LAYOUTS: ReadonlyArray<ReadonlyArray<readonly [number, number, number]>> = [
  [[0, 0, 26]],
  [[-12, 0, 22], [15, 0, 17]],
  [[-11, 2, 21], [15, -11, 14], [14, 14, 14]],
  [[-12, 4, 20], [12, -15, 13], [19, 4, 12], [5, 20, 12]],
  [[-12, 4, 19], [10, -17, 12], [20, 0, 11], [8, 19, 11], [-8, -20, 9]],
];
const TOPPING_SCALE = { bowl: 0.62, soup: 0.8 } as const; // у мисці та супі продукти лежать на основі — дрібніше

/**
 * Власна ілюстрація страви «згори»: посуд + продукти зі складу, розкладені секторами.
 * Детермінована (seed = id рецепта): та сама страва завжди виглядає однаково. Декоративна.
 */
export function DishArt({ art = FALLBACK, seed, className = "" }: { art?: Art; seed: string; className?: string }) {
  const rand = rng(`art:${seed}`);
  const items = art.items.length > 0 ? art.items : ["greens"];

  if (art.vessel === "glass") return <Glass items={items} className={className} />;

  const isBowl = art.vessel !== "plate";
  const inner = isBowl ? 37 : 38;
  // Для каш і йогуртів перший продукт — це «основа», що заповнює миску.
  const base = art.vessel === "bowl" ? items[0] : undefined;
  const toppings = base ? items.slice(1) : items;
  const n = toppings.length;
  const start = rand() * Math.PI * 2;
  const soup = art.vessel === "soup";

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden focusable="false">
      <circle cx="51" cy="53" r="47" fill="var(--food-shade)" />
      <circle cx="50" cy="50" r="47" fill={isBowl ? "var(--food-bowl)" : "var(--food-plate)"} />
      <circle cx="50" cy="50" r="47" fill="none" stroke="var(--food-rim)" strokeWidth="1.2" />
      <circle cx="50" cy="50" r={inner} fill={isBowl ? "var(--food-bowl-in)" : "var(--food-plate-in)"} />
      {soup ? <circle cx="50" cy="50" r={inner - 2} fill={`var(--food-${BROTH[art.broth ?? "gold"]})`} /> : null}
      {base ? <g>{drawItem(base, { cx: 50, cy: 50, r: (inner - 2) / 0.85, rand, key: "base" })}</g> : null}
      {soup ? <circle cx="38" cy="38" r="5" fill="var(--food-light)" opacity="0.5" /> : null}
      {toppings.map((kind, i) => {
        const spot = LAYOUTS[Math.min(n, LAYOUTS.length) - 1]?.[i];
        if (!spot) return null;
        const scale = art.vessel === "bowl" || art.vessel === "soup" ? TOPPING_SCALE[art.vessel] : 1;
        const [x, y, r] = spot;
        const cos = Math.cos(start), sin = Math.sin(start);
        const cx = Math.round((50 + (x * cos - y * sin) * scale) * 100) / 100;
        const cy = Math.round((50 + (x * sin + y * cos) * scale) * 100) / 100;
        return <g key={kind}>{drawItem(kind, { cx, cy, r: r * scale, rand, key: `${i}` })}</g>;
      })}
    </svg>
  );
}

/** Напої та смузі — склянка збоку з «топінгом». */
function Glass({ items, className }: { items: string[]; className: string }) {
  const rand = rng(`glass:${items.join()}`);
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden focusable="false">
      <circle cx="50" cy="52" r="46" fill="var(--food-plate-in)" />
      <path d="M30 22h40l-5 62a6 6 0 0 1-6 5H41a6 6 0 0 1-6-5z" fill="var(--food-plate)" stroke="var(--food-rim)" strokeWidth="1.5" />
      <path d="M33 38h34l-3.8 45a4 4 0 0 1-4 3.6H40.8a4 4 0 0 1-4-3.6z" fill="var(--food-cream)" />
      <path d="M33 38h34" stroke="var(--food-rim)" strokeWidth="1" />
      {items.slice(1, 3).map((kind, i) => (
        <g key={kind}>{drawItem(kind, { cx: 44 + i * 12, cy: 32, r: 7, rand, key: `g${i}` })}</g>
      ))}
    </svg>
  );
}
