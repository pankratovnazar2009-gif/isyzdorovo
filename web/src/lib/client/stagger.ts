import type { CSSProperties } from "react";

/** Порядковий номер для поступової появи елементів (.reveal використовує --i). */
export function stagger(i: number): CSSProperties {
  return { "--i": i } as CSSProperties;
}
