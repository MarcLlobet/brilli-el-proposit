"use client";

import { useEffect, useRef } from "react";
import { BRILLIS, type Color } from "@/lib/brillis";
import { FACETES, ompleFaceta, TAULA } from "@/lib/gemma";
import { colorDe, talla, type Lamina } from "@/lib/lamina";
import s from "./Revelacio.module.css";

const DURADA = 2100;

function segell(color: Color, mida: number) {
  const c = document.createElement("canvas");
  c.width = c.height = mida;
  const g = c.getContext("2d")!;
  g.translate(mida / 2, mida / 2);
  g.scale(mida / 102, mida / 102);
  const poligon = (punts: [number, number][], fill: string) => {
    g.beginPath();
    punts.forEach(([x, y]) => g.lineTo(x, y));
    g.fillStyle = fill;
    g.fill();
  };
  g.beginPath();
  g.arc(0, 0, 50, 0, 7);
  g.fillStyle = BRILLIS[color].gemma;
  g.fill();
  FACETES.forEach((f) => poligon(f.punts, ompleFaceta(f.llum)));
  poligon(TAULA, "rgba(255,255,255,.28)");
  poligon(
    [
      [-17, -13],
      [-2, -22],
      [6, -19],
      [-15, -3],
    ],
    "rgba(255,255,255,.95)",
  );
  return c;
}

const limita = (n: number) => Math.min(1, Math.max(0, n));

/** Les làmines tal com estan ara: els brillis es desenganxen fins que només queda el teu. */
export function Revelacio({
  color,
  lamines,
  alFinal,
}: {
  color: Color;
  lamines: Lamina[];
  alFinal: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const final = useRef(alFinal);
  useEffect(() => {
    final.current = alFinal;
  });

  useEffect(() => {
    const canvas = ref.current!;
    const g = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio, 2);
    const w = innerWidth;
    const h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    g.scale(dpr, dpr);

    const columnes = w < 700 ? 9 : 16;
    const pas = w / columnes;
    const files = Math.ceil(h / pas) + 1;
    const mida = pas * 0.6;
    const segells = new Map(
      (Object.keys(BRILLIS) as Color[]).map((c) => [c, segell(c, Math.ceil(mida * dpr))] as const),
    );
    const gran = segell(color, Math.ceil(Math.min(w, h) * 0.6 * dpr));

    const totes = lamines.flatMap((l) => talla(l.ara, l.columnes));
    const triat = { col: Math.floor(columnes / 2), fila: Math.floor(files / 2) };
    const brillis = Array.from({ length: columnes * files }, (_, i) => {
      const col = i % columnes;
      const fila = Math.floor(i / columnes);
      return {
        x: (col + 0.5) * pas,
        y: (fila + 0.5) * pas,
        meu: col === triat.col && fila === triat.fila,
        img: segells.get(colorDe(totes[fila % totes.length]?.[col]) as Color),
        surt: 250 + Math.random() * 850,
        gir: (Math.random() - 0.5) * 5,
        cau: h * (0.5 + Math.random() * 0.6),
      };
    });

    let marc = 0;
    const inici = performance.now();
    const pinta = (ara: number) => {
      const t = ara - inici;
      g.clearRect(0, 0, w, h);
      for (const b of brillis) {
        if (b.meu || !b.img) continue;
        const p = limita((t - b.surt) / 600);
        if (p >= 1) continue;
        g.save();
        g.globalAlpha = 1 - p * p;
        g.translate(b.x, b.y + b.cau * p * p);
        g.rotate(b.gir * p);
        g.drawImage(b.img, -mida / 2, -mida / 2, mida, mida);
        g.restore();
      }
      const meu = brillis.find((b) => b.meu)!;
      const k = limita((t - 1150) / 650);
      const e = 1 - (1 - k) ** 3;
      const m = mida + (Math.min(w, h) * 0.6 - mida) * e;
      g.drawImage(
        gran,
        meu.x + (w / 2 - meu.x) * e - m / 2,
        meu.y + (h / 2 - meu.y) * e - m / 2,
        m,
        m,
      );

      if (t < DURADA) marc = requestAnimationFrame(pinta);
      else final.current();
    };
    marc = requestAnimationFrame(pinta);
    return () => cancelAnimationFrame(marc);
  }, [color, lamines]);

  return (
    <div className={s.vel} role="status">
      <span className="nomes-lector">Buscant el teu brilli</span>
      <canvas ref={ref} className={s.canvas} />
    </div>
  );
}
