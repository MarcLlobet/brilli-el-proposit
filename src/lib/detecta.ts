/** Troba els brillis d’una foto: primer la quadrícula, després el color de cada casella. Tot al navegador. */
import { BUIT, LLETRA } from "./lamina.ts";
import type { Color } from "./brillis.ts";

export interface Imatge {
  width: number;
  height: number;
  /** RGBA, com la dona un canvas */
  data: Uint8ClampedArray | Uint8Array;
}
export type Punt = [number, number];

/** Centres dels quatre brillis de les puntes: dalt esquerra, dalt dreta, baix dreta, baix esquerra. */
export interface Graella {
  puntes: [Punt, Punt, Punt, Punt];
  columnes: number;
  files: number;
}

const mediana = (v: number[]) => {
  const o = v.toSorted((a, b) => a - b);
  return o.length ? o[o.length >> 1]! : 0;
};
const resta = (a: Punt, b: Punt): Punt => [a[0] - b[0], a[1] - b[1]];
const llarg = (v: Punt) => Math.hypot(v[0], v[1]);

/* ---------- Projecció ---------- */

/** Resol un sistema lineal petit per eliminació de Gauss. */
function resol(m: number[][]): number[] | null {
  const n = m.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let f = c + 1; f < n; f++) if (Math.abs(m[f]![c]!) > Math.abs(m[p]![c]!)) p = f;
    if (Math.abs(m[p]![c]!) < 1e-12) return null;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let f = 0; f < n; f++) {
      if (f === c) continue;
      const k = m[f]![c]! / m[c]![c]!;
      for (let j = c; j <= n; j++) m[f]![j]! -= k * m[c]![j]!;
    }
  }
  return m.map((fila, i) => fila[n]! / fila[i]!);
}

type Projeccio = (u: number, v: number) => Punt;

/** Homografia per mínims quadrats, de coordenades de la quadrícula a píxels. */
function homografia(parells: { q: Punt; p: Punt }[]): Projeccio | null {
  const mu = Math.max(...parells.map(({ q }) => Math.abs(q[0])), 1);
  const mv = Math.max(...parells.map(({ q }) => Math.abs(q[1])), 1);
  const a = Array.from({ length: 8 }, () => new Array<number>(9).fill(0));
  const acumula = (f: number[], y: number) => {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) a[i]![j]! += f[i]! * f[j]!;
      a[i]![8]! += f[i]! * y;
    }
  };
  for (const { q, p } of parells) {
    const u = q[0] / mu,
      v = q[1] / mv,
      x = p[0] / 1000,
      y = p[1] / 1000;
    acumula([u, v, 1, 0, 0, 0, -u * x, -v * x], x);
    acumula([0, 0, 0, u, v, 1, -u * y, -v * y], y);
  }
  const h = resol(a);
  if (!h) return null;
  return (qu, qv) => {
    const u = qu / mu,
      v = qv / mv;
    const w = h[6]! * u + h[7]! * v + 1;
    return [
      ((h[0]! * u + h[1]! * v + h[2]!) / w) * 1000,
      ((h[3]! * u + h[4]! * v + h[5]!) / w) * 1000,
    ];
  };
}

export function projecta({ puntes, columnes, files }: Graella): Projeccio {
  const [c, f] = [Math.max(columnes - 1, 1), Math.max(files - 1, 1)];
  const q: Punt[] = [
    [0, 0],
    [c, 0],
    [c, f],
    [0, f],
  ];
  return homografia(q.map((qi, i) => ({ q: qi, p: puntes[i]! }))) ?? (() => puntes[0]);
}

/* ---------- Quadrícula ---------- */

/** Taques petites i rodones de color viu: els brillis que no són de plata. */
function taques({ width: w, height: h, data }: Imatge, llum: [number, number, number]): Punt[] {
  const viu = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const r = data[i * 4]! / llum[0],
      g = data[i * 4 + 1]! / llum[1],
      b = data[i * 4 + 2]! / llum[2];
    const max = Math.max(r, g, b);
    if (max > 40 && (max - Math.min(r, g, b)) / max > 0.42) viu[i] = 1;
  }
  const trobades: { c: Punt; area: number }[] = [];
  const pila: number[] = [];
  for (let inici = 0; inici < w * h; inici++) {
    if (viu[inici] !== 1) continue;
    let area = 0,
      x0 = w,
      x1 = 0,
      y0 = h,
      y1 = 0;
    pila.push(inici);
    viu[inici] = 2;
    while (pila.length) {
      const i = pila.pop()!;
      const x = i % w,
        y = (i / w) | 0;
      area++;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      if (x > 0 && viu[i - 1] === 1) {
        viu[i - 1] = 2;
        pila.push(i - 1);
      }
      if (x < w - 1 && viu[i + 1] === 1) {
        viu[i + 1] = 2;
        pila.push(i + 1);
      }
      if (y > 0 && viu[i - w] === 1) {
        viu[i - w] = 2;
        pila.push(i - w);
      }
      if (y < h - 1 && viu[i + w] === 1) {
        viu[i + w] = 2;
        pila.push(i + w);
      }
    }
    const [dx, dy] = [x1 - x0 + 1, y1 - y0 + 1];
    if (
      area >= 20 &&
      area < (w * h) / 400 &&
      Math.max(dx, dy) / Math.min(dx, dy) < 1.7 &&
      area / (dx * dy) > 0.45
    )
      trobades.push({ c: [(x0 + x1) / 2, (y0 + y1) / 2], area });
  }
  // La mida que més es repeteix és la dels brillis.
  let millor: typeof trobades = [];
  for (const { area } of trobades) {
    const grup = trobades.filter((t) => t.area > area / 1.8 && t.area < area * 1.8);
    if (grup.length > millor.length) millor = grup;
  }
  return millor.map((t) => t.c);
}

/** El pas més repetit entre brillis veïns, a prop d’un angle (0 = horitzontal, 1 = vertical). */
function pas(punts: Punt[], vertical: boolean): Punt | null {
  const veins: Punt[] = [];
  for (const a of punts) {
    let millor: Punt | null = null;
    for (const b of punts) {
      const d = resta(b, a);
      const [llargada, desvio] = vertical ? [d[1], Math.abs(d[0])] : [d[0], Math.abs(d[1])];
      if (llargada > 3 && desvio < llargada * 0.4 && (!millor || llarg(d) < llarg(millor)))
        millor = d;
    }
    if (millor) veins.push(millor);
  }
  let grup: Punt[] = [];
  for (const v of veins) {
    const g = veins.filter((o) => llarg(resta(o, v)) < llarg(v) * 0.15);
    if (g.length > grup.length) grup = g;
  }
  return grup.length < 4 ? null : [mediana(grup.map((v) => v[0])), mediana(grup.map((v) => v[1]))];
}

/** Tint de la llum: el to que més es repeteix a la foto, que sol ser el del paper. */
function tint({ width: w, height: h, data }: Imatge): [number, number, number] {
  const calaixos = new Map<number, [number, number, number, number]>();
  const salt = Math.max(1, Math.floor((w * h) / 40000));
  for (let i = 0; i < w * h; i += salt) {
    const [r, g, b] = [data[i * 4]!, data[i * 4 + 1]!, data[i * 4 + 2]!];
    const t = r + g + b;
    if (t < 150 || Math.max(r, g, b) > 250) continue;
    const clau = Math.round((r / t) * 40) * 100 + Math.round((b / t) * 40);
    const c = calaixos.get(clau) ?? [0, 0, 0, 0];
    calaixos.set(clau, [c[0] + r / t, c[1] + g / t, c[2] + b / t, c[3] + 1]);
  }
  const [r, g, b, n] = [...calaixos.values()].toSorted((a, c) => c[3] - a[3])[0] ?? [1, 1, 1, 1];
  return [(3 * r) / n, (3 * g) / n, (3 * b) / n];
}

/** null si no s’hi veu cap làmina */
export function trobaGraella(img: Imatge): Graella | null {
  const [sense, amb] = [ordena(taques(img, [1, 1, 1])), ordena(taques(img, tint(img)))];
  const mida = (g: Graella | null) => (g ? g.columnes * g.files : 0);
  return mida(amb) > mida(sense) ? amb : sense;
}

function ordena(punts: Punt[]): Graella | null {
  if (punts.length < 12) return null;
  const h = pas(punts, false),
    v = pas(punts, true);
  if (!h || !v) return null;

  // Es numera cada brilli a partir d’un veí ja numerat, així la perspectiva no hi fa res.
  let millor = new Map<number, Punt>();
  const vistos = new Set<number>();
  const det = h[0] * v[1] - h[1] * v[0];
  for (let llavor = 0; llavor < punts.length; llavor++) {
    if (vistos.has(llavor)) continue;
    const index = new Map<number, Punt>([[llavor, [0, 0]]]);
    const cua = [llavor];
    vistos.add(llavor);
    while (cua.length) {
      const a = cua.shift()!;
      const [ia, ja] = index.get(a)!;
      punts.forEach((p, b) => {
        if (vistos.has(b)) return;
        const d = resta(p, punts[a]!);
        const i = (d[0] * v[1] - d[1] * v[0]) / det,
          j = (h[0] * d[1] - h[1] * d[0]) / det;
        const [ri, rj] = [Math.round(i), Math.round(j)];
        const n = Math.abs(ri) + Math.abs(rj);
        if (n < 1 || n > 3 || Math.hypot(i - ri, j - rj) > 0.24) return;
        index.set(b, [ia + ri, ja + rj]);
        vistos.add(b);
        cua.push(b);
      });
    }
    if (index.size > millor.size) millor = index;
  }
  if (millor.size < 12) return null;

  let parells = [...millor].map(([k, q]) => ({ q, p: punts[k]! }));
  let proj = homografia(parells);
  for (let volta = 0; volta < 3 && proj; volta++) {
    const mida = Math.min(llarg(h), llarg(v));
    const bons = parells.filter(({ q, p }) => llarg(resta(proj!(q[0], q[1]), p)) < mida * 0.3);
    if (bons.length < 12) break;
    parells = bons;
    proj = homografia(parells);
  }
  if (!proj) return null;

  const us = parells.map(({ q }) => q[0]),
    vs = parells.map(({ q }) => q[1]);
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  return {
    puntes: [proj(u0, v0), proj(u1, v0), proj(u1, v1), proj(u0, v1)],
    columnes: u1 - u0 + 1,
    files: v1 - v0 + 1,
  };
}

export type Vora = "dalt" | "dreta" | "baix" | "esquerra";

/** Afegeix o treu una fila o una columna per una vora, seguint la perspectiva. */
export function mouVora(g: Graella, vora: Vora, quant: 1 | -1): Graella {
  const p = projecta(g);
  let [u0, v0, u1, v1] = [0, 0, g.columnes - 1, g.files - 1];
  if (vora === "dalt") v0 -= quant;
  if (vora === "baix") v1 += quant;
  if (vora === "esquerra") u0 -= quant;
  if (vora === "dreta") u1 += quant;
  if (u1 <= u0 || v1 <= v0) return g;
  return {
    puntes: [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)],
    columnes: u1 - u0 + 1,
    files: v1 - v0 + 1,
  };
}

/* ---------- Color ---------- */

/** De RGB relatiu al paper (1 = blanc de la làmina) a Lab. */
function lab(r: number, g: number, b: number): [number, number, number] {
  const lin = (c: number) => Math.min(Math.max(c, 0), 1.3) ** 2.2;
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.9505);
  const y = f(0.2126 * R + 0.7152 * G + 0.0722 * B);
  const z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.089);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export interface Mostra {
  L: number;
  a: number;
  b: number;
  /** Quant varia la llum dins la casella: un forat és llis, un brilli de plata no */
  relleu: number;
}

export function mostres(img: Imatge, g: Graella): Mostra[] {
  const { width: w, height: h, data } = img;
  const proj = projecta(g);
  const entorn = (centre: Punt, radi: number) => {
    const px: Punt[] = [];
    const r = Math.max(1, radi);
    for (let y = Math.ceil(centre[1] - r); y <= centre[1] + r; y++)
      for (let x = Math.ceil(centre[0] - r); x <= centre[0] + r; x++)
        if (x >= 0 && y >= 0 && x < w && y < h && Math.hypot(x - centre[0], y - centre[1]) <= r)
          px.push([x, y]);
    // Mitjana amb els veïns: si no, el gra de la foto sembla la brillantor d’un brilli de plata.
    return px.map(([x, y]) => {
      const t = [0, 0, 0] as [number, number, number];
      let n = 0;
      for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++)
        for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
          const k = (yy * w + xx) * 4;
          t[0] += data[k]!;
          t[1] += data[k + 1]!;
          t[2] += data[k + 2]!;
          n++;
        }
      return [t[0] / n, t[1] / n, t[2] / n] as const;
    });
  };
  const mig = (px: (readonly [number, number, number])[]) =>
    [0, 1, 2].map((c) => mediana(px.map((p) => p[c]!))) as [number, number, number];

  // Paper entre brillis: diu quin color té la llum en aquell racó de la foto.
  const paper = (u: number, v: number) => {
    const [x, y] = proj(u, v);
    const [x2, y2] = proj(u + 1, v);
    return mig(entorn([x, y], Math.hypot(x2 - x, y2 - y) * 0.09));
  };

  const res: Mostra[] = [];
  for (let j = 0; j < g.files; j++)
    for (let i = 0; i < g.columnes; i++) {
      const c = proj(i, j);
      const mida = Math.min(
        llarg(resta(proj(i + 0.5, j), proj(i - 0.5, j))),
        llarg(resta(proj(i, j + 0.5), proj(i, j - 0.5))),
      );
      const voltants = [
        paper(i - 0.5, j - 0.5),
        paper(i + 0.5, j - 0.5),
        paper(i - 0.5, j + 0.5),
        paper(i + 0.5, j + 0.5),
      ];
      const blanc = [0, 1, 2].map((k) =>
        Math.max(20, voltants.map((p) => p[k]!).toSorted((a, b) => a - b)[1]!),
      );
      const tots = entorn(c, mida * 0.3);
      const llums = tots
        .map((p) => (p[0] + p[1] + p[2]) / (blanc[0]! + blanc[1]! + blanc[2]!))
        .toSorted((a, b) => a - b);
      const relleu =
        (llums[(llums.length * 0.9) | 0] ?? 0) - (llums[(llums.length * 0.1) | 0] ?? 0);
      // Els reflexos es mengen el color: compta la meitat de píxels amb més croma.
      const labs = tots
        .filter((p) => Math.min(...p) < 235)
        .map((p) => lab(p[0] / blanc[0]!, p[1] / blanc[1]!, p[2] / blanc[2]!))
        .toSorted((p, q) => Math.hypot(q[1], q[2]) - Math.hypot(p[1], p[2]));
      const vius = labs.slice(0, Math.max(1, labs.length >> 1));
      res.push({
        L: mediana(vius.map((p) => p[0])),
        a: mediana(vius.map((p) => p[1])),
        b: mediana(vius.map((p) => p[2])),
        relleu,
      });
    }
  return res;
}

/** Color típic de cada brilli en Lab relatiu al paper, mesurat sobre la làmina de debò. Els rars han de convèncer més. */
const PATRONS: [color: Color, L: number, a: number, b: number, rar?: number][] = [
  ["plata", 83, 0, -4],
  ["daurat", 62, 4, 53],
  ["llima", 66, -12, 47],
  ["turquesa", 55, -15, -30],
  ["rosa", 65, 26, -4],
  ["lila", 45, 28, -24],
  ["verd", 61, -43, 51],
  ["vermell", 39, 43, 25],
  ["fucsia", 53, 53, -4],
  ["texa", 47, -5, -27, 50],
  ["blau", 37, 18, -57],
  ["marro", 39, 14, 25, 25],
  ["granat", 12, 16, 6, 140],
  ["taronja", 56, 28, 36, 40],
  ["maragda", 56, -40, 19, 50],
];

export function classifica({ L, a, b, relleu }: Mostra): string {
  const croma = Math.hypot(a, b);
  if (croma < 16 && relleu < 0.3 && L > 60) return BUIT;
  let millor: Color = "plata";
  let distancia = Infinity;
  for (const [color, pL, pa, pb, rar = 0] of PATRONS) {
    const d = ((L - pL) / 3) ** 2 + (a - pa) ** 2 + (b - pb) ** 2 + rar;
    if (d < distancia) [millor, distancia] = [color, d];
  }
  return LLETRA[millor];
}

/** Les lletres de tota la quadrícula, fila per fila. */
export const llegeix = (img: Imatge, g: Graella) => mostres(img, g).map(classifica).join("");
