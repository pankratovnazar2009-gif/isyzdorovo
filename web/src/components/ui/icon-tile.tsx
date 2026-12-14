import type { LucideIcon } from "lucide-react";

type Tone = "accent" | "soft" | "ink" | "danger";
type Size = "sm" | "md" | "lg";

const TONES: Record<Tone, string> = {
  accent: "bg-accent text-on-accent",
  soft: "bg-accent-soft text-on-accent",
  ink: "bg-ink text-accent",
  danger: "bg-danger-soft text-danger",
};

const SIZES: Record<Size, { box: string; icon: number }> = {
  sm: { box: "size-9 rounded-sm", icon: 18 },
  md: { box: "size-12 rounded-md", icon: 22 },
  lg: { box: "size-16 rounded-lg", icon: 28 },
};

/** Квадратна плитка з іконкою — як категорії в меню доставки. Іконка декоративна: підпис дає сусідній текст. */
export function IconTile({ icon: Icon, tone = "soft", size = "md" }: { icon: LucideIcon; tone?: Tone; size?: Size }) {
  const s = SIZES[size];
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${s.box} ${TONES[tone]}`} aria-hidden>
      <Icon size={s.icon} strokeWidth={2} />
    </span>
  );
}
