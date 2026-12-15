type Props = { className?: string; animated?: boolean };

/** Знак застосунку — тарілка з виделкою і ножем (той самий малюнок, що на іконці). */
export function PlateMark({ className = "", animated = false }: Props) {
  const a = animated ? "plate-anim" : "";
  return (
    <svg viewBox="80 80 352 352" className={`${a} ${className}`} aria-hidden focusable="false">
      <circle className="plate-fill" cx="256" cy="256" r="164" fill="var(--color-surface)" />
      <circle className="plate-rim" cx="256" cy="256" r="164" transform="rotate(-90 256 256)" fill="none" stroke="var(--color-ink)" strokeWidth="18" pathLength={100} />
      <circle className="plate-well" cx="256" cy="256" r="114" fill="none" stroke="var(--color-line)" strokeWidth="8" />
      <g className="plate-fork" fill="var(--color-ink)">
        <rect x="198" y="160" width="10" height="66" rx="5" />
        <rect x="216" y="160" width="10" height="66" rx="5" />
        <rect x="234" y="160" width="10" height="66" rx="5" />
        <path d="M198 218 h46 v14 a23 23 0 0 1 -23 23 a23 23 0 0 1 -23 -23 z" />
        <rect x="213" y="246" width="16" height="108" rx="8" />
      </g>
      <g className="plate-knife" fill="var(--color-ink)">
        <path d="M276 160 c30 12 38 62 30 112 h-30 z" />
        <rect x="276" y="262" width="16" height="92" rx="8" />
      </g>
    </svg>
  );
}
