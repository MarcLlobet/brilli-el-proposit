import type { CSSProperties } from "react";
import { FACETES, ompleFaceta, TAULA } from "@/lib/gemma";
import { BRILLIS, type Color } from "@/lib/brillis";

const punts = (p: [number, number][]) => p.map((c) => c.join()).join(" ");

/** Es pinta un sol cop al layout; cada brilli n’és un <use>. */
export function DefinicioGemma() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="gemma" viewBox="-50 -50 100 100" overflow="visible">
        <circle r="50" fill="currentColor" />
        {FACETES.map((f, i) => (
          <polygon key={i} points={punts(f.punts)} fill={ompleFaceta(f.llum)} />
        ))}
        <polygon points={punts(TAULA)} fill="rgba(255,255,255,.28)" />
        <path d="M-17-13 L-2-22 L6-19 L-15-3Z" fill="#fff" opacity=".95" />
        <circle r="49" fill="none" stroke="rgba(0,0,0,.22)" strokeWidth="2" />
      </symbol>
    </svg>
  );
}

export function Gemma({
  color,
  className,
  style,
}: {
  color: Color;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={className}
      viewBox="-50 -50 100 100"
      aria-hidden="true"
      style={{ color: BRILLIS[color].gemma, ...style }}
    >
      <use href="#gemma" x="-50" y="-50" width="100" height="100" />
    </svg>
  );
}
