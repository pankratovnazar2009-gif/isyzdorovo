import { Img, staticFile } from "remotion";
import { theme } from "../theme";

export const PHONE_W = 640;
/** Пропорції знімків екрана: 390×844. */
export const PHONE_H = Math.round((PHONE_W * 844) / 390);

/**
 * Телефон зі справжнім екраном застосунку. scrollY — прокрутка довгого знімка (у px екрана телефона),
 * zoom/focus — наближення до частини екрана.
 */
export const Phone: React.FC<{ src: string; scrollY?: number; zoom?: number; focusX?: number; focusY?: number; style?: React.CSSProperties }> = ({
  src, scrollY = 0, zoom = 1, focusX = 0.5, focusY = 0.5, style,
}) => (
  <div style={{ width: PHONE_W, height: PHONE_H, borderRadius: 84, background: theme.colors.ink, padding: 16,
    boxShadow: "0 60px 120px -40px rgba(60,40,10,0.55), 0 20px 40px -20px rgba(60,40,10,0.35)", ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 68, overflow: "hidden", background: theme.colors.bg }}>
      <Img src={staticFile(src)} style={{ position: "absolute", top: 0, left: 0, width: "100%",
        transform: `scale(${zoom}) translateY(${-scrollY}px)`, transformOrigin: `${focusX * 100}% ${focusY * 100}%` }} />
      <div style={{ position: "absolute", top: 18, left: "50%", width: 150, height: 40, marginLeft: -75, borderRadius: 20, background: theme.colors.ink }} />
    </div>
  </div>
);
