import { AbsoluteFill, interpolate } from "remotion";
import { Caption } from "../components/chip";
import { Entrance, useBreathe, useSpring } from "../components/motion";
import { PlateMark } from "../components/plate-mark";
import { theme } from "../theme";

/** Знак, назва, обіцянка. */
export const Logo: React.FC = () => {
  const float = useBreathe(26, 8);
  const word = useSpring(14, "snappy");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `translateY(${float}px)` }}>
        <PlateMark size={440} />
      </div>
      <div style={{ marginTop: 70, fontFamily: theme.fonts.display, fontWeight: 700, fontSize: 160, letterSpacing: "-0.03em", color: theme.colors.ink,
        opacity: word, transform: `translateY(${interpolate(word, [0, 1], [60, 0])}px) scale(${interpolate(word, [0, 1], [0.9, 1])})` }}>
        Тарілка
      </div>
      <Entrance delay={26} y={30}>
        <Caption style={{ marginTop: 28, textAlign: "center" }}>Меню на день під твою норму</Caption>
      </Entrance>
    </AbsoluteFill>
  );
};
