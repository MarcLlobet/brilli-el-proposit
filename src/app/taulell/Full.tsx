"use client";

import { memo, useRef, type PointerEvent } from "react";
import { Gemma } from "@/components/Gemma";
import { colorDe, talla } from "@/lib/lamina";
import s from "./taulell.module.css";

/** La làmina de debò. De costat, el dit pinta; amunt i avall, la pàgina es desplaça. */
export function Full({
  text,
  columnes,
  pinta,
}: {
  text: string;
  columnes: number;
  pinta: (caselles: number[]) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const alt = Math.ceil(text.length / columnes);
  const tras = useRef<{ des: number; mogut: boolean } | null>(null);

  function casella(e: PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    const col = Math.floor(((e.clientX - r.left) / r.width) * columnes);
    const fila = Math.floor(((e.clientY - r.top) / r.height) * alt);
    return (
      Math.min(Math.max(fila, 0), alt - 1) * columnes + Math.min(Math.max(col, 0), columnes - 1)
    );
  }

  /** El dit va més de pressa que els esdeveniments: s’omplen les caselles del mig. */
  function cami(a: number, b: number) {
    const [fa, ca, fb, cb] = [
      Math.floor(a / columnes),
      a % columnes,
      Math.floor(b / columnes),
      b % columnes,
    ];
    const passos = Math.max(Math.abs(fb - fa), Math.abs(cb - ca), 1);
    return Array.from(
      { length: passos + 1 },
      (_, k) =>
        Math.round(fa + ((fb - fa) * k) / passos) * columnes +
        Math.round(ca + ((cb - ca) * k) / passos),
    );
  }

  return (
    <div
      ref={ref}
      className={s.full}
      role="group"
      aria-label="Làmina de brillis"
      onPointerDown={(e) => {
        tras.current = { des: casella(e), mogut: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const t = tras.current;
        const ara = casella(e);
        if (!t || ara === t.des) return;
        pinta(cami(t.des, ara));
        tras.current = { des: ara, mogut: true };
      }}
      onPointerUp={() => {
        if (tras.current && !tras.current.mogut) pinta([tras.current.des]);
        tras.current = null;
      }}
      onPointerCancel={() => {
        tras.current = null;
      }}
    >
      {talla(text, columnes).map((fila, i) => (
        <Fila key={i} fila={fila} columnes={columnes} />
      ))}
    </div>
  );
}

const Fila = memo(function Fila({ fila, columnes }: { fila: string; columnes: number }) {
  return (
    <div className={s.fila} style={{ gridTemplateColumns: `repeat(${columnes}, 1fr)` }}>
      {[...fila].map((lletra, i) => {
        const color = colorDe(lletra);
        return color ? <Gemma key={i} color={color} /> : <i key={i} />;
      })}
    </div>
  );
});
