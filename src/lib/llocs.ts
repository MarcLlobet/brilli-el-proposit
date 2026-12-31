export type Lloc =
  | "front"
  | "entrecelles"
  | "cella"
  | "templa"
  | "cuaUll"
  | "pomul"
  | "llagrima"
  | "nas"
  | "piga"
  | "clotet"
  | "barbeta"
  | "dalt"
  | "arrel";

export type Costat = "esquerra" | "dreta";

interface PuntDeCara {
  /** Coordenades al dibuix de 400 × 500, vist com en un mirall i al costat esquerre */
  x: number;
  y: number;
  /** null: el lloc és al mig de la cara i no té costat */
  frase: string | Record<Costat, string>;
}

export const LLOCS: Record<Lloc, PuntDeCara> = {
  front: { x: 200, y: 150, frase: "al mig del front" },
  entrecelles: { x: 200, y: 212, frase: "entre les celles" },
  cella: {
    x: 92,
    y: 180,
    frase: {
      esquerra: "sobre la punta de la cella esquerra",
      dreta: "sobre la punta de la cella dreta",
    },
  },
  dalt: { x: 200, y: 98, frase: "a dalt de tot del front, tocant als cabells" },
  arrel: { x: 200, y: 252, frase: "a l’arrel del nas, entre els ulls" },
  templa: {
    x: 60,
    y: 206,
    frase: { esquerra: "a la templa esquerra", dreta: "a la templa dreta" },
  },
  cuaUll: {
    x: 73,
    y: 268,
    frase: { esquerra: "a la cua de l’ull esquerre", dreta: "a la cua de l’ull dret" },
  },
  pomul: { x: 100, y: 310, frase: { esquerra: "al pòmul esquerre", dreta: "al pòmul dret" } },
  llagrima: {
    x: 133,
    y: 298,
    frase: {
      esquerra: "sota l’ull esquerre, com una llàgrima",
      dreta: "sota l’ull dret, com una llàgrima",
    },
  },
  nas: {
    x: 172,
    y: 326,
    frase: { esquerra: "a l’aleta esquerra del nas", dreta: "a l’aleta dreta del nas" },
  },
  piga: {
    x: 156,
    y: 362,
    frase: {
      esquerra: "sobre el llavi, a l’esquerra, com una piga",
      dreta: "sobre el llavi, a la dreta, com una piga",
    },
  },
  clotet: {
    x: 118,
    y: 384,
    frase: { esquerra: "al clotet de la galta esquerra", dreta: "al clotet de la galta dreta" },
  },
  barbeta: { x: 200, y: 452, frase: "a la barbeta" },
};

export function situa(lloc: Lloc, costat: Costat) {
  const { x, y, frase } = LLOCS[lloc];
  if (typeof frase === "string") return { x, y, frase, teCostat: false };
  return { x: costat === "esquerra" ? x : 400 - x, y, frase: frase[costat], teCostat: true };
}
