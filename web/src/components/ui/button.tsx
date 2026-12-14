import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "dark" | "outline" | "ghost";
type Size = "lg" | "md" | "sm" | "icon";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-bold select-none " +
  "transition-[background-color,border-color,color,transform,box-shadow] duration-[var(--duration-micro)] ease-[var(--ease-out-quart)] " +
  "active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-accent text-on-accent shadow-button hover:bg-accent-strong disabled:hover:bg-accent",
  dark: "bg-ink text-on-ink hover:bg-ink-hover disabled:hover:bg-ink",
  outline: "border-[1.5px] border-line-strong bg-surface text-text hover:border-ink disabled:hover:border-line-strong",
  ghost: "text-muted hover:bg-surface-2 hover:text-text disabled:hover:bg-transparent",
};

const SIZES: Record<Size, string> = {
  lg: "h-14 px-7 text-body",
  md: "h-11 px-5 text-small",
  sm: "h-9 px-4 text-small",
  icon: "size-11 shrink-0",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; block?: boolean };

export function Button({ variant = "primary", size = "md", block, className = "", disabled, type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${block ? "w-full" : ""} ${className}`}
      {...rest}
    />
  );
}
