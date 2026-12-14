import type { ReactNode } from "react";

/** Малювання одного продукту: купка фігур у колі (cx, cy, r). rand — детермінований генератор. */
export type Cluster = { cx: number; cy: number; r: number; rand: () => number; key: string };

const v = (name: string) => `var(--food-${name})`;

const BASE_R = 14;
const k = (c: Cluster) => c.r / BASE_R;
const count = (c: Cluster, n: number) => Math.max(1, Math.round(n * 1.4 * Math.min(2.2, k(c) ** 2)));

const round2 = (x: number) => Math.round(x * 100) / 100;

function points(c: Cluster, n: number): Array<[number, number]> {
  return Array.from({ length: count(c, n) }, () => {
    const a = c.rand() * Math.PI * 2;
    const d = Math.sqrt(c.rand()) * c.r * 0.8;
    // Округлюємо: Math.cos/sin на сервері й у браузері можуть різнитися в останньому знаку → помилка гідратації.
    return [round2(c.cx + Math.cos(a) * d), round2(c.cy + Math.sin(a) * d)];
  });
}
const rot = (c: Cluster) => Math.round(c.rand() * 180);

const bed = (color: string, c: Cluster, opacity = 0.45) => (
  <circle key={`${c.key}bed`} cx={c.cx} cy={c.cy} r={c.r * 0.82} fill={v(color)} opacity={opacity} />
);

const pile = (color: string, n: number, size: number) => (c: Cluster) => [bed(color, c), ...dots(color, n, size)(c)];

const dots = (color: string, n: number, size: number) => (c: Cluster) =>
  points(c, n).map(([x, y], i) => <circle key={`${c.key}${i}`} cx={x} cy={y} r={size * k(c) * (0.8 + c.rand() * 0.4)} fill={v(color)} />);

const chunks = (color: string, n: number, w: number, h: number) => (c: Cluster) =>
  points(c, n).map(([x, y], i) => (
    <rect key={`${c.key}${i}`} x={x - (w * k(c)) / 2} y={y - (h * k(c)) / 2} width={w * k(c)} height={h * k(c)} rx={(Math.min(w, h) * k(c)) / 2.6} fill={v(color)} transform={`rotate(${rot(c)} ${x} ${y})`} />
  ));

const slices = (color: string, inner: string, n: number, size: number) => (c: Cluster) =>
  points(c, n).map(([x, y], i) => (
    <g key={`${c.key}${i}`}>
      <circle cx={x} cy={y} r={size * k(c)} fill={v(color)} />
      <circle cx={x} cy={y} r={size * k(c) * 0.62} fill={inner.startsWith("rgb") ? inner : v(inner)} />
    </g>
  ));

const leaves = (color: string, n: number, len: number) => (c: Cluster) =>
  points(c, n).map(([x, y], i) => (
    <ellipse key={`${c.key}${i}`} cx={x} cy={y} rx={len * k(c)} ry={len * k(c) * 0.45} fill={v(color)} transform={`rotate(${rot(c)} ${x} ${y})`} />
  ));

const rings = (color: string, n: number, size: number, width: number) => (c: Cluster) =>
  points(c, n).map(([x, y], i) => <circle key={`${c.key}${i}`} cx={x} cy={y} r={size * k(c)} fill="none" stroke={v(color)} strokeWidth={width * k(c)} />);

const arcs = (color: string, n: number, size: number, width: number) => (c: Cluster) =>
  points(c, n).map(([x, y], i) => (
    <path key={`${c.key}${i}`} d={`M${x - size * k(c)} ${y} q${size * k(c)} ${-size * k(c) * 1.2} ${size * k(c) * 2} 0`} fill="none" stroke={v(color)} strokeWidth={width * k(c)} strokeLinecap="round" transform={`rotate(${rot(c)} ${x} ${y})`} />
  ));

const blob = (color: string, texture?: string) => (c: Cluster) => [
  <circle key={`${c.key}b`} cx={c.cx} cy={c.cy} r={c.r * 0.85} fill={v(color)} stroke="var(--food-rim)" strokeWidth={1} />,
  ...(texture ? dots(texture, 7, c.r * 0.06)({ ...c, r: c.r * 0.8 }) : []),
];

const egg = (full: Cluster) => {
  const c = { ...full, r: Math.min(full.r, 15) };
  const n = full.r > 12 ? 2 : 1;
  return points({ ...c, r: full.r * 0.45 }, Math.round(n / 1.4)).map(([x, y], i) => (
    <g key={`${c.key}${i}`}>
      <ellipse cx={x} cy={y} rx={c.r * 0.55} ry={c.r * 0.48} fill={v("egg")} />
      <circle cx={x + 1} cy={y - 0.5} r={c.r * 0.22} fill={v("yolk")} />
    </g>
  ));
};

const fish = (color: string) => (c: Cluster) => {
  const w = c.r * 1.5, h = c.r * 0.8;
  return [
    <g key={`${c.key}f`} transform={`rotate(${rot(c) - 90} ${c.cx} ${c.cy})`}>
      <rect x={c.cx - w / 2} y={c.cy - h / 2} width={w} height={h} rx={h / 2.2} fill={v(color)} />
      {[-0.2, 0.1, 0.4].map((k) => (
        <path key={k} d={`M${c.cx + w * k} ${c.cy - h / 2.6} l${-w * 0.08} ${h / 1.3}`} stroke="var(--food-light)" strokeWidth={1.2} strokeLinecap="round" />
      ))}
    </g>,
  ];
};

const patty = (color: string) => (c: Cluster) =>
  points({ ...c, r: c.r * 0.6 }, c.r > 12 ? 3 : 2).flatMap(([x, y], i) => [
    <circle key={`${c.key}${i}`} cx={x} cy={y} r={c.r * 0.42} fill={v(color)} />,
    <circle key={`${c.key}${i}h`} cx={x - 1.5} cy={y - 1.5} r={c.r * 0.12} fill="var(--food-light)" />,
  ]);

const broccoli = (c: Cluster) =>
  points(c, 4).flatMap(([x, y], i) =>
    [0, 1, 2].map((j) => <circle key={`${c.key}${i}${j}`} cx={x + (j - 1) * 2.6 * k(c)} cy={y + (j === 1 ? -2.2 * k(c) : 0)} r={2.9 * k(c)} fill={v("broccoli")} />),
  );

const bread = (c: Cluster) => [
  <rect key={`${c.key}b`} x={c.cx - c.r * 0.7} y={c.cy - c.r * 0.6} width={c.r * 1.4} height={c.r * 1.2} rx={c.r * 0.3} fill={v("bread")} transform={`rotate(${rot(c)} ${c.cx} ${c.cy})`} />,
  <rect key={`${c.key}c`} x={c.cx - c.r * 0.5} y={c.cy - c.r * 0.4} width={c.r} height={c.r * 0.8} rx={c.r * 0.2} fill={v("grain")} transform={`rotate(${rot(c)} ${c.cx} ${c.cy})`} />,
];

const drizzle = (color: string) => (c: Cluster) => [
  <path key={`${c.key}d`} d={`M${c.cx - c.r * 0.7} ${c.cy} q${c.r * 0.35} ${-c.r * 0.6} ${c.r * 0.7} 0 t${c.r * 0.7} 0`} fill="none" stroke={v(color)} strokeWidth={2.2} strokeLinecap="round" />,
];

const DRAW: Record<string, (c: Cluster) => ReactNode[]> = {
  egg,
  meat: chunks("meat", 5, 8, 6), meat_light: chunks("meat-light", 5, 9, 6), meat_dark: chunks("meat-dark", 5, 8, 5),
  patty: patty("patty"), mince: pile("patty", 18, 1.8), tofu: chunks("tofu", 6, 6, 6),
  fish_white: fish("fish-white"), fish_red: fish("fish-red"), fish_silver: fish("fish-silver"), fish_flake: pile("fish-red", 10, 2.2),
  shrimp: arcs("shrimp", 4, 3.5, 3), rings: rings("cauliflower", 5, 3, 1.8),
  curd: blob("curd", "grain"), cream: blob("cream"), cheese: chunks("cheese", 5, 5, 5),
  beans: (c) => [bed("beans", c, 0.3), ...leaves("beans", 10, 2.6)(c)], beans_light: pile("beans-light", 12, 2.2), lentils: pile("lentils", 22, 1.3),
  buckwheat: pile("buckwheat", 34, 1.2), grain: (c) => [bed("grain", c, 0.9), ...dots("oats", 16, 0.9)(c)], oats: (c) => [bed("oats", c, 0.5), ...leaves("oats", 16, 2)(c)],
  pasta: (c) => [bed("pasta", c, 0.35), ...arcs("pasta", 9, 3.2, 2)(c)], bread, pancake: chunks("pancake", 3, 14, 6),
  potato: chunks("potato", 6, 8, 7), broccoli, cauliflower: dots("cauliflower", 6, 3.4),
  zucchini: slices("zucchini", "cauliflower", 4, 4), cucumber: slices("cucumber", "cabbage", 5, 3.6),
  pepper: chunks("pepper", 6, 10, 2.6), tomato: slices("tomato", "berry-red", 4, 4.2), carrot: chunks("carrot", 7, 5, 3),
  onion: rings("onion", 4, 3.2, 1.4), greens: leaves("greens", 9, 3.2), cabbage: (c) => [bed("cabbage", c, 0.5), ...chunks("cabbage", 9, 10, 2.2)(c)],
  mushroom: slices("mushroom", "tofu", 5, 3.2), green_beans: chunks("greens", 7, 11, 2.4), eggplant: slices("eggplant", "tofu", 4, 4),
  beet: chunks("beet", 8, 4.5, 4.5), pumpkin: chunks("pumpkin", 6, 6, 6), avocado: leaves("avocado", 4, 5),
  peas: pile("peas", 14, 1.9), apple: slices("apple", "cream", 3, 4.5), banana: slices("banana", "cream", 5, 3.6),
  orange: slices("orange", "honey", 4, 4.2), berries_blue: dots("berry-blue", 10, 2.2), berries_red: dots("berry-red", 7, 2.8),
  raisins: dots("raisin", 9, 1.5), nuts: chunks("nuts", 5, 4.5, 3.5), seeds: dots("seeds", 14, 0.8),
  cocoa: drizzle("cocoa"), honey: drizzle("honey"),
};

export function drawItem(kind: string, c: Cluster): ReactNode[] {
  return (DRAW[kind] ?? dots("meat-light", 6, 2.5))(c);
}
