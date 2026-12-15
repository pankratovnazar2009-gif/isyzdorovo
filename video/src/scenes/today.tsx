import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Caption } from "../components/chip";
import { Entrance, WordReveal } from "../components/motion";
import { Phone } from "../components/phone";
import { clamp, theme } from "../theme";

/** Головний екран: меню на сьогодні, плавно прокручуємо справжній знімок. */
export const Today: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = interpolate(frame, [55, 150], [0, 1450], { ...clamp, easing: theme.ease.inOut });
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 230 }}>
      <div style={{ width: 880 }}>
        <WordReveal text="Щоранку — готове меню" size={96} highlight={3} />
        <Entrance delay={14} y={24}>
          <Caption style={{ marginTop: 26 }}>Сніданок, обід, вечеря й перекус</Caption>
        </Entrance>
      </div>
      <Entrance delay={8} y={160} style={{ marginTop: 56, transform: "scale(0.8)", transformOrigin: "top center" }}>
        <Phone src="shots/today-full.png" scrollY={scroll} />
      </Entrance>
    </AbsoluteFill>
  );
};
