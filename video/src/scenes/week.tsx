import { AbsoluteFill, interpolate } from "remotion";
import { Caption, Chip } from "../components/chip";
import { Entrance, WordReveal, useBreathe, useSpring } from "../components/motion";
import { Phone } from "../components/phone";
import { theme } from "../theme";

const Check: React.FC = () => (
  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke={theme.colors.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/** Тиждень наперед: телефон заїжджає збоку, позначка «з'їдено» вистрибує. */
export const Week: React.FC = () => {
  const slide = useSpring(6, "smooth");
  const pop = useSpring(58, "bouncy");
  const float = useBreathe(24, 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
      <div style={{ width: 880 }}>
        <WordReveal text="Плануй тиждень наперед" size={96} />
        <Entrance delay={14} y={24}>
          <Caption style={{ marginTop: 26 }}>Обери страви на 7 днів, а в будні лише відмічай з’їдене</Caption>
        </Entrance>
      </div>
      <div style={{ position: "relative", marginTop: 50 }}>
        <div style={{ opacity: slide, transform: `translateX(${interpolate(slide, [0, 1], [700, 0])}px) rotate(${interpolate(slide, [0, 1], [8, 0])}deg)` }}>
          <div style={{ transform: "scale(0.78)", transformOrigin: "top center" }}>
            <Phone src="shots/week.png" />
          </div>
        </div>
        <div style={{ position: "absolute", left: -30, top: 330, opacity: pop,
          transform: `translateY(${float}px) rotate(-4deg) scale(${interpolate(pop, [0, 1], [0.5, 1])})` }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "22px 40px", borderRadius: 999, background: theme.colors.primary,
            fontFamily: theme.fonts.body, fontWeight: 800, fontSize: 52, color: theme.colors.ink, boxShadow: `0 0 60px ${theme.colors.glow}` }}>
            <Check /> з’їдено
          </div>
        </div>
        <div style={{ position: "absolute", right: -20, top: 760, opacity: pop, transform: `rotate(5deg) scale(${interpolate(pop, [0, 1], [0.5, 1])})` }}>
          <Chip size={46}>7 днів</Chip>
        </div>
      </div>
    </AbsoluteFill>
  );
};
