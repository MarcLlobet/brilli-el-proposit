/** Geometria d’un brilli de radi 50 centrat a l’origen: la comparteixen l’SVG i el canvas. */
export interface Faceta {
  punts: [number, number][];
  /** -1 (ombra) … 1 (llum) */
  llum: number;
}

const COSTATS = 8;
const LLUM = -Math.PI * 0.7;
const r1 = (n: number) => Math.round(n * 10) / 10;
const polar = (r: number, a: number): [number, number] => [
  r1(r * Math.cos(a)),
  r1(r * Math.sin(a)),
];

function talla(): Faceta[] {
  const pas = (2 * Math.PI) / COSTATS;
  const facetes: Faceta[] = [];
  const posa = (punts: [number, number][], angle: number, guspira: number) =>
    facetes.push({ punts, llum: r1(Math.cos(angle - LLUM) * 0.6 + guspira) });

  for (let i = 0; i < COSTATS; i++) {
    const a = i * pas;
    const mig = a + pas / 2;
    // Estels al voltant de la taula, i corona partida en dues fins al cantell
    posa([polar(24, a), polar(37, mig), polar(24, a + pas)], mig, i % 2 ? 0.3 : -0.1);
    posa([polar(24, a), polar(50, a), polar(37, mig)], a, 0.25);
    posa([polar(24, a + pas), polar(50, a + pas), polar(37, mig)], a + pas, -0.3);
    posa([polar(50, a), polar(50, mig), polar(37, mig)], mig, -0.2);
    posa([polar(50, mig), polar(50, a + pas), polar(37, mig)], mig, 0.15);
  }
  return facetes;
}

export const FACETES = talla();
export const TAULA = Array.from({ length: COSTATS }, (_, i) =>
  polar(24, (i * 2 * Math.PI) / COSTATS),
);

export const ompleFaceta = (llum: number) =>
  llum >= 0
    ? `rgba(255,255,255,${r1(Math.min(llum, 1) * 0.8 * 10) / 10})`
    : `rgba(0,0,0,${r1(Math.min(-llum, 1) * 0.55 * 10) / 10})`;
