/**
 * Ілюстрація «тарілка згори»: кільце їжі розбите на сегменти кольорами білків, вуглеводів і жирів,
 * з відкритим проміжком — той самий мотив, що й іконка застосунку. Суто декоративна.
 */
const R = 54;
const C = 2 * Math.PI * R;
const SEGMENTS = [
  { from: 0.02, to: 0.36, color: "var(--color-protein)" },
  { from: 0.4, to: 0.66, color: "var(--color-carbs)" },
  { from: 0.7, to: 0.84, color: "var(--color-fat)" },
];

export function PlateArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 220" className={className} aria-hidden focusable="false">
      {/* виделка */}
      <g fill="var(--color-ink)">
        <rect x="20" y="96" width="9" height="104" rx="4.5" />
        <rect x="12" y="34" width="5" height="52" rx="2.5" />
        <rect x="22" y="34" width="5" height="52" rx="2.5" />
        <rect x="32" y="34" width="5" height="52" rx="2.5" />
        <path d="M12 80h25v8a12.5 12.5 0 0 1-25 0z" />
      </g>
      {/* ніж */}
      <path d="M231 34c11 8 15 34 13 66h-9v100a4.5 4.5 0 0 1-9 0V40a6 6 0 0 1 5-6z" fill="var(--color-ink)" />
      {/* тарілка */}
      <circle cx="130" cy="117" r="96" fill="var(--color-surface)" />
      <circle cx="130" cy="117" r="96" fill="none" stroke="var(--color-ink)" strokeOpacity="0.08" strokeWidth="2" />
      <circle cx="130" cy="117" r="76" fill="var(--color-surface-2)" />
      <g transform="rotate(-90 130 117)" fill="none" strokeWidth="26" strokeLinecap="round">
        {SEGMENTS.map((s) => (
          <circle
            key={s.color}
            cx="130"
            cy="117"
            r={R}
            stroke={s.color}
            strokeDasharray={`${(s.to - s.from) * C} ${C}`}
            strokeDashoffset={-s.from * C}
          />
        ))}
      </g>
      <circle cx="130" cy="117" r="22" fill="var(--color-surface)" />
    </svg>
  );
}
