import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Caption } from "../components/chip";
import { Entrance, WordReveal, useSpring } from "../components/motion";
import { PlateMark } from "../components/plate-mark";
import { theme } from "../theme";

/** Фінал: одна дія — встановити. Світиться лише кнопка. */
export const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const btn = useSpring(34, "bouncy");
  const pulse = 1 + Math.sin(Math.max(0, frame - 60) / 9) * 0.02;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 100px" }}>
      <PlateMark size={300} />
      <WordReveal text="Встанови Тарілку" size={120} delay={10} highlight={1} style={{ justifyContent: "center", marginTop: 60, textAlign: "center" }} />
      <Entrance delay={24} y={24}>
        <Caption style={{ marginTop: 30, textAlign: "center" }}>Безкоштовно · просто за посиланням</Caption>
      </Entrance>
      <div style={{ marginTop: 70, opacity: btn, transform: `scale(${interpolate(btn, [0, 1], [0.6, 1]) * pulse})` }}>
        <div style={{ padding: "40px 90px", borderRadius: 999, background: theme.colors.ink, color: theme.colors.surface, fontFamily: theme.fonts.body,
          fontWeight: 800, fontSize: 60, boxShadow: `0 0 60px ${theme.colors.glow}, 0 0 120px ${theme.colors.glow}` }}>
          Встановити
        </div>
      </div>
    </AbsoluteFill>
  );
};
