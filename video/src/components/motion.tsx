import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { theme } from "../theme";

type SpringName = keyof typeof theme.spring;

export function useSpring(delay: number, kind: SpringName = "smooth") {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: theme.spring[kind] });
}

/** Поява: прозорість + підйом + масштаб разом. */
export const Entrance: React.FC<{ delay?: number; y?: number; kind?: SpringName; style?: React.CSSProperties; children: React.ReactNode }> = ({
  delay = 0, y = 50, kind = "smooth", style, children,
}) => {
  const p = useSpring(delay, kind);
  return (
    <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [y, 0])}px) scale(${interpolate(p, [0, 1], [0.94, 1])})` }}>
      <div style={style}>{children}</div>
    </div>
  );
};

/** Заголовок по словах; highlight — індекс слова з жовтою «пігулкою», що з'являється за 5 кадрів після слова. */
export const WordReveal: React.FC<{ text: string; delay?: number; per?: number; size: number; highlight?: number; style?: React.CSSProperties }> = ({
  text, delay = 0, per = 3, size, highlight, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", columnGap: size * 0.26, rowGap: size * 0.06, fontFamily: theme.fonts.display, fontWeight: 700,
      fontSize: size, lineHeight: 1.05, letterSpacing: "-0.03em", color: theme.colors.ink, ...style }}>
      {text.split(" ").map((word, i) => {
        const d = delay + i * per;
        const p = spring({ frame: frame - d, fps, config: theme.spring.snappy });
        const pill = i === highlight ? spring({ frame: frame - d - 5, fps, config: theme.spring.bouncy }) : 0;
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", opacity: p, transform: `translateY(${interpolate(p, [0, 1], [size * 0.35, 0])}px)` }}>
            {i === highlight && (
              <span style={{ position: "absolute", inset: `${-size * 0.04}px ${-size * 0.14}px`, borderRadius: size * 0.2, background: theme.colors.primary,
                transform: `scaleX(${pill})`, transformOrigin: "left center", zIndex: -1, boxShadow: `0 0 60px ${theme.colors.glow}` }} />
            )}
            {word}
          </span>
        );
      })}
    </div>
  );
};

/** Ледь помітне «дихання» для елементів, що довго стоять у кадрі. */
export function useBreathe(speed = 30, amp = 6) {
  const frame = useCurrentFrame();
  return Math.sin(frame / speed) * amp;
}
