import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Chip } from "../components/chip";
import { useSpring } from "../components/motion";
import { Phone } from "../components/phone";
import { theme } from "../theme";

const CUISINES = ["Українська", "Італійська", "Грузинська", "Азійська", "Мексиканська"];

/** Рецепти: лічильник 195, кухні по черзі, два телефони віялом. */
export const Recipes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const count = spring({ frame: frame - 4, fps, config: { damping: 30, stiffness: 60 } });
  const head = useSpring(0, "snappy");
  const left = useSpring(20, "smooth");
  const right = useSpring(28, "smooth");
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
      <div style={{ width: 880, opacity: head, transform: `translateY(${interpolate(head, [0, 1], [40, 0])}px)` }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 28, fontFamily: theme.fonts.display, fontWeight: 700, color: theme.colors.ink, letterSpacing: "-0.03em" }}>
          <span style={{ fontSize: 200, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{Math.round(count * 195)}</span>
          <span style={{ fontSize: 84 }}>рецептів</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 34 }}>
          {CUISINES.map((c, i) => {
            const p = spring({ frame: frame - 16 - i * 4, fps, config: theme.spring.snappy });
            return (
              <span key={c} style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1])})` }}>
                <Chip size={38}>{c}</Chip>
              </span>
            );
          })}
        </div>
      </div>
      <div style={{ position: "relative", width: 1080, height: 1000, marginTop: 40 }}>
        <div style={{ position: "absolute", left: 70, top: 40, opacity: left,
          transform: `translateY(${interpolate(left, [0, 1], [200, 0])}px) rotate(${interpolate(left, [0, 1], [0, -7])}deg) scale(0.62)`, transformOrigin: "top left" }}>
          <Phone src="shots/recipes.png" />
        </div>
        <div style={{ position: "absolute", right: 70, top: 90, opacity: right,
          transform: `translateY(${interpolate(right, [0, 1], [240, 0])}px) rotate(${interpolate(right, [0, 1], [0, 6])}deg) scale(0.62)`, transformOrigin: "top right" }}>
          <Phone src="shots/recipe.png" />
        </div>
      </div>
    </AbsoluteFill>
  );
};
