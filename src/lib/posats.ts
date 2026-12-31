import { BRILLIS, type Color } from "./brillis.ts";
import type { Lamina } from "./lamina.ts";
import { type Costat, type Lloc, LLOCS, situa } from "./llocs.ts";

/** Un brilli donat de debò. És públic: hi va el que es veu a la cara, mai la data de naixement. */
export interface Posat {
  id: string;
  nom: string;
  color: Color;
  lloc: Lloc;
  costat: Costat;
  /** Només si la persona ho ha volgut */
  proposit?: string;
}

/** Tot el que hi ha al gist: el que queda i el que ja s’ha posat. */
export interface Nit {
  lamines: Lamina[];
  posats: Posat[];
}

const MAXIM = 80;

/** Un Posat amb tot el que cal, o null: ve d’un QR o d’un gist que algú pot haver tocat. */
export function llegeixPosat(dades: Partial<Record<keyof Posat, unknown>>): Posat | null {
  const text = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, MAXIM) : "");
  const [id, nom, color, lloc, costat, proposit] = [
    text(dades.id),
    text(dades.nom),
    text(dades.color),
    text(dades.lloc),
    text(dades.costat),
    text(dades.proposit),
  ];
  if (!id || !nom || !Object.hasOwn(BRILLIS, color) || !Object.hasOwn(LLOCS, lloc)) return null;
  return {
    id,
    nom,
    color: color as Color,
    lloc: lloc as Lloc,
    costat: costat === "dreta" ? "dreta" : "esquerra",
    ...(proposit && { proposit }),
  };
}

/**
 * L’adreça del taulell que porta un convidat a dins, per fer-ne un QR.
 * Va darrere del «#», que no s’envia a cap servidor.
 */
export const enllacPosat = (posat: Posat, taulell: string) =>
  `${taulell}#${new URLSearchParams({ ...posat }).toString()}`;

export const posatDeLEnllac = (ancora: string) =>
  llegeixPosat(Object.fromEntries(new URLSearchParams(ancora.replace(/^#/, ""))));

export const descriu = (p: Posat) => `${BRILLIS[p.color].nom}, ${situa(p.lloc, p.costat).frase}`;
