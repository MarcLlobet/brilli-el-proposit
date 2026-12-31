import type { CSSProperties } from "react";
import { BRILLIS, type Color } from "@/lib/brillis";

/** El brilli que posa color a la pàgina, o a un tros: tota la resta és perla i tinta. */
export const accent = (color: Color) =>
  ({ "--accent": BRILLIS[color].gemma, "--vel": BRILLIS[color].vel }) as CSSProperties;
