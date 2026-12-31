import type { CSSProperties } from "react";
import { BRILLIS, type Color } from "@/lib/brillis";

/** Variables CSS del cartell d’un color. */
export function cartell(color: Color) {
  const b = BRILLIS[color];
  return {
    "--camp": b.camp,
    "--paper": b.paper,
    "--tinta": b.tinta,
    "--text": b[b.text],
    "--contra": b.text === "paper" ? b.tinta : b.paper,
  } as CSSProperties;
}
