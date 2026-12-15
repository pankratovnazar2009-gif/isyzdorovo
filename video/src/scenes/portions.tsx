import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Caption, Chip } from "../components/chip";
import { Entrance, WordReveal, useSpring } from "../components/motion";
import { Phone } from "../components/phone";
import { clamp, theme } from "../theme";

/** Порції: наближаємось до картки страви, «×1,25 порції» вистрибує поруч. */
export const Portions: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [18, 62], [1, 1.5], { ...clamp, easing: theme.ease.inOut });
  const pop = useSpring(62, "bouncy");
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
      <div style={{ width: 880 }}>
        <WordReveal text="Порції під тебе" size={110} highlight={2} />
        <Entrance delay={12} y={24}>
          <Caption style={{ marginTop: 26 }}>Вага, зріст і ціль — решту Тарілка рахує сама. Без калорій і таблиць.</Caption>
        </Entrance>
      </div>
      <div style={{ position: "relative", marginTop: 50 }}>
        <Entrance delay={4} y={140} style={{ transform: "scale(0.78)", transformOrigin: "top center" }}>
          <Phone src="shots/today.png" zoom={zoom} focusX={0.62} focusY={0.7} />
        </Entrance>
        <div style={{ position: "absolute", right: -60, top: 930, opacity: pop,
          transform: `rotate(-5deg) scale(${interpolate(pop, [0, 1], [0.5, 1])}) translateY(${interpolate(pop, [0, 1], [40, 0])}px)` }}>
          <Chip size={64}>×1,25 порції</Chip>
        </div>
      </div>
    </AbsoluteFill>
  );
};
