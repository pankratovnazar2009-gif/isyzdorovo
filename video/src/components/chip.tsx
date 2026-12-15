import { theme } from "../theme";

/** Біла «пігулка» з підписом — як фішки в застосунку. */
export const Chip: React.FC<{ children: React.ReactNode; dark?: boolean; size?: number }> = ({ children, dark, size = 40 }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: `${size * 0.42}px ${size * 0.8}px`, borderRadius: 999,
    background: dark ? theme.colors.ink : theme.colors.surface, color: dark ? theme.colors.surface : theme.colors.ink,
    fontFamily: theme.fonts.body, fontWeight: 800, fontSize: size, boxShadow: "0 14px 30px -16px rgba(60,40,10,0.35)" }}>
    {children}
  </span>
);

export const Caption: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <p style={{ margin: 0, fontFamily: theme.fonts.body, fontWeight: 600, fontSize: 44, lineHeight: 1.3, color: theme.colors.muted, ...style }}>{children}</p>
);
