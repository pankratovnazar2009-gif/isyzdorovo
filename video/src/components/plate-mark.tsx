import { interpolate } from "remotion";
import { useSpring } from "./motion";
import { theme } from "../theme";

/** Знак застосунку: обідок тарілки «малюється», прибори вистрибують по черзі. */
export const PlateMark: React.FC<{ size: number; delay?: number }> = ({ size, delay = 0 }) => {
  const plate = useSpring(delay, "smooth");
  const rim = useSpring(delay + 3, "smooth");
  const fork = useSpring(delay + 12, "bouncy");
  const knife = useSpring(delay + 16, "bouncy");
  const circ = 2 * Math.PI * 164;
  return (
    <svg viewBox="80 80 352 352" width={size} height={size} style={{ overflow: "visible" }}>
      <g style={{ transform: `scale(${interpolate(plate, [0, 1], [0.8, 1])})`, transformOrigin: "256px 256px", opacity: plate }}>
        <circle cx="256" cy="256" r="164" fill={theme.colors.surface} />
        <circle cx="256" cy="256" r="114" fill="none" stroke={theme.colors.line} strokeWidth="8" />
      </g>
      <circle cx="256" cy="256" r="164" fill="none" stroke={theme.colors.ink} strokeWidth="18" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={circ * (1 - rim)} transform="rotate(-90 256 256)" />
      <g fill={theme.colors.ink} style={{ opacity: fork, transform: `translateY(${interpolate(fork, [0, 1], [40, 0])}px)` }}>
        <rect x="198" y="160" width="10" height="66" rx="5" />
        <rect x="216" y="160" width="10" height="66" rx="5" />
        <rect x="234" y="160" width="10" height="66" rx="5" />
        <path d="M198 218 h46 v14 a23 23 0 0 1 -23 23 a23 23 0 0 1 -23 -23 z" />
        <rect x="213" y="246" width="16" height="108" rx="8" />
      </g>
      <g fill={theme.colors.ink} style={{ opacity: knife, transform: `translateY(${interpolate(knife, [0, 1], [40, 0])}px)` }}>
        <path d="M276 160 c30 12 38 62 30 112 h-30 z" />
        <rect x="276" y="262" width="16" height="92" rx="8" />
      </g>
    </svg>
  );
};
