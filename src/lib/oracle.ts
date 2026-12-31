import type { Color } from "./brillis.ts";
import { situa, type Costat, type Lloc } from "./llocs.ts";
import { ANY_PERSONAL, RAO_BLAU, TEMA_LLIURE, TEMES } from "./temes.ts";

export const ANY = 2027;
export const MAX_PROPOSITS = 2;

export interface Convidat {
  id: string;
  nom: string;
  dia: number;
  mes: number;
  any: number;
  /** El primer decideix el lloc; l’últim, el color. */
  proposits: string[];
}

export interface Veredicte {
  color: Color;
  lloc: Lloc;
  costat: Costat;
  x: number;
  y: number;
  frase: string;
  perLloc: { proposit: string; rao: string };
  perColor: { proposit: string; rao: string };
  perCostat: string | null;
  numero: { valor: number; text: string };
}

const senseAccents = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

const sumaXifres = (n: number): number =>
  n < 10 ? n : sumaXifres([...String(n)].reduce((total, xifra) => total + Number(xifra), 0));

/** Valor pitagòric del nom: a=1 … i=9, j=1 … */
const numeroDelNom = (nom: string) =>
  [...senseAccents(nom)]
    .filter((c) => c >= "a" && c <= "z")
    .reduce((total, c) => total + ((c.charCodeAt(0) - 97) % 9) + 1, 0);

export function polirProposit(text: string) {
  const net = text.trim().replace(/\s+/g, " ").replace(/[.!…]+$/, "").replace(/^(jo )?(vull|quiero) /i, "");
  return net.charAt(0).toLowerCase() + net.slice(1);
}

export function temaDe(proposit: string) {
  const exacte = TEMES.find((t) => t.proposit === proposit);
  if (exacte) return exacte;
  const text = senseAccents(proposit);
  // Si n’hi encaixa més d’un, mana la primera paraula reconeguda: «escriure un llibre» és crear.
  const [millor] = TEMES.map((tema) => ({ tema, on: text.search(tema.pistes) }))
    .filter(({ on }) => on >= 0)
    .sort((a, b) => a.on - b.on);
  return millor?.tema ?? TEMA_LLIURE;
}

export function dataValida(dia: number, mes: number, any: number) {
  const d = new Date(Date.UTC(any, mes - 1, dia));
  return any >= 1900 && any < ANY && d.getUTCDate() === dia && d.getUTCMonth() === mes - 1;
}

const tocaCapDAny = (dia: number, mes: number) => (mes === 12 && dia >= 30) || (mes === 1 && dia <= 2);

export function consulta({ nom, dia, mes, proposits }: Omit<Convidat, "id">): Veredicte {
  const primer = proposits[0] ?? "";
  const ultim = proposits.at(-1) ?? primer;
  const anyPersonal = sumaXifres(dia + mes + sumaXifres(ANY));

  const { llocs } = temaDe(primer);
  const { colors } = temaDe(ultim);
  const [lloc, raoLloc] = llocs[numeroDelNom(nom) % llocs.length]!;
  const [colorTema, raoTema] = colors[anyPersonal % colors.length]!;
  const [color, raoColor]: [Color, string] = tocaCapDAny(dia, mes) ? ["blau", RAO_BLAU] : [colorTema, raoTema];

  const costat: Costat = dia % 2 === 0 ? "esquerra" : "dreta";
  const { x, y, frase, teCostat } = situa(lloc, costat);

  return {
    color,
    lloc,
    costat,
    x,
    y,
    frase,
    perLloc: { proposit: primer, rao: raoLloc },
    perColor: { proposit: ultim, rao: raoColor },
    perCostat: !teCostat
      ? null
      : costat === "esquerra"
        ? `Vas néixer un dia ${dia}, parell: et toca el costat esquerre, el del cor.`
        : `Vas néixer un dia ${dia}, senar: et toca el costat dret, el de passar a l’acció.`,
    numero: { valor: anyPersonal, text: ANY_PERSONAL[anyPersonal]! },
  };
}
