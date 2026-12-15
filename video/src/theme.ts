// Єдине джерело кольорів, кривих і пружин для відео — палітра «Sunny kitchen» застосунку.
import { Easing } from "remotion";
import { loadFont as loadUnbounded } from "@remotion/google-fonts/Unbounded";
import { loadFont as loadManrope } from "@remotion/google-fonts/Manrope";

const display = loadUnbounded("normal", { weights: ["600", "700"], subsets: ["cyrillic", "latin"] });
const body = loadManrope("normal", { weights: ["500", "600", "700", "800"], subsets: ["cyrillic", "latin"] });

export const theme = {
  colors: {
    bg: "#f6f4ee",
    bgAlt: "#f0ede4",
    surface: "#fffdf8",
    primary: "#ffc928", // головний акцент — заливки під темним текстом
    primaryStrong: "#ffb800",
    soft: "#fff1c4",
    ink: "#1c1b17",
    muted: "#686456",
    line: "#e9e5da",
    glow: "rgba(255, 184, 0, 0.45)",
  },
  fonts: { display: display.fontFamily, body: body.fontFamily },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
  /** 100 BPM при 30 fps — 18 кадрів на долю; монтажні склейки стоять на долях. */
  beat: 18,
} as const;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
