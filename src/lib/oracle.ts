import { carta, ELEMENTS, elementsPerFalta, type Carta, type Element } from "./astres.ts";
import { BRILLIS, type Color } from "./brillis.ts";
import { AMB_ARTICLE, COLORS_DE, deElement, elementDe, RAO_BLAU } from "./horoscop.ts";
import { compta, LAMINA_INICIAL, type Estoc } from "./lamina.ts";
import { type Costat, situa, type Lloc } from "./llocs.ts";
import { TEMA_LLIURE, TEMES } from "./temes.ts";

export const ANY = 2027;
const ESTOC_INICIAL = compta([LAMINA_INICIAL]);
export const MAX_PROPOSITS = 2;

export interface Naixement {
  dia: number;
  mes: number;
  any: number;
}

export interface Convidat extends Naixement {
  id: string;
  nom: string;
  /** El primer decideix el lloc; l’últim explica el color. */
  proposits: string[];
  /** Queda fixat quan es demana: si després s’acaba, el brilli ja és seu. */
  color?: Color;
}

export interface Veredicte {
  color: Color;
  lloc: Lloc;
  costat: Costat;
  x: number;
  y: number;
  frase: string;
  carta: Carta;
  perLloc: { proposit: string; palau: string; rao: string };
  perColor: { proposit: string; raons: string[] };
  perCostat: string | null;
}

const senseAccents = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function polirProposit(text: string) {
  const net = text
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.!…]+$/, "")
    .replace(/^(jo )?(vull|quiero) /i, "");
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

const tocaCapDAny = ({ dia, mes }: Naixement) =>
  (mes === 12 && dia >= 30) || (mes === 1 && dia <= 2);

/** Tots els colors, del que més convé a la persona al que menys. */
export function colorsPerOrdre(n: Naixement): Color[] {
  const c = carta(n.dia, n.mes, n.any, ANY);
  const ordre = elementsPerFalta(c).flatMap((e) => {
    // Dins de l’element, cada color surt en proporció als que n’hi ha a la làmina.
    const colors = COLORS_DE[e].filter((color) => color !== "blau");
    let bola =
      (n.dia * 37 + n.mes * 101 + n.any * 13) %
      colors.reduce((t, color) => t + ESTOC_INICIAL[color], 0);
    const tocat = colors.find((color) => (bola -= ESTOC_INICIAL[color]) < 0)!;
    return [tocat, ...colors.filter((color) => color !== tocat)];
  });
  const primers: Color[] = tocaCapDAny(n) ? ["blau"] : [];
  // Any propi: quan torna el teu animal, toca anar de vermell.
  if (c.animal === "cabra") primers.push("vermell", "fucsia");
  return [...new Set<Color>([...primers, ...ordre, "blau"])];
}

/** null: no queda cap brilli. Sense estoc (sense connexió) se suposa que n’hi ha de tots. */
export function triaColor(n: Naixement, estoc: Estoc | null): Color | null {
  return colorsPerOrdre(n).find((c) => !estoc || estoc[c] > 0) ?? null;
}

const llista = (parts: string[]) =>
  parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} i ${parts.at(-1)}`;

function raonsDelColor(n: Naixement, c: Carta, color: Color, proposit: string): string[] {
  const ideal = elementsPerFalta(c)[0]!;
  const element: Element = elementDe(color);
  const ajuda = temaDe(proposit).elements[element];

  if (color === "blau" && tocaCapDAny(n)) return [RAO_BLAU, `El blau és aigua. ${ajuda}`];
  if (c.animal === "cabra" && element === "foc")
    return [
      `El 2027 és any de la Cabra, i tu ets cabra: és el teu any propi. Per passar-lo amb sort cal portar vermell${color === "vermell" ? "" : `, i el ${BRILLIS[color].nom} és el parent més proper que queda`}.`,
      `A més, el vermell és foc. ${ajuda}`,
    ];

  const tens = ELEMENTS.filter((e) => c.compte[e] > 0);
  const diagnosi =
    c.compte[ideal] === 0
      ? `Els signes del teu any, el teu mes i el teu dia porten ${llista(tens)}. ${majuscula(deElement(ideal))}, ni gota.`
      : `Als signes del teu any, el teu mes i el teu dia hi ha tots cinc elements, però ${AMB_ARTICLE[ideal]} va molt just.`;
  const quin = BRILLIS[color].nom.replace(/^de /, "");
  const article = color === "plata" ? "La" : "El";
  if (element === ideal)
    return [diagnosi, `${article} ${quin} és ${element}, el que et falta. ${ajuda}`];
  return [
    diagnosi,
    `Però de brillis ${deElement(ideal)} ja no en queden, i ${article.toLowerCase()} ${quin}, que és ${element}, també et fa servei. ${ajuda}`,
  ];
}

const majuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function consulta(convidat: Omit<Convidat, "id">): Veredicte {
  const { dia, mes, any, proposits } = convidat;
  const primer = proposits[0] ?? "";
  const ultim = proposits.at(-1) ?? primer;
  const c = carta(dia, mes, any, ANY);
  const color = convidat.color ?? triaColor(convidat, null)!;

  const { lloc, palau, raoLloc } = temaDe(primer);
  const costat: Costat = c.yang ? "esquerra" : "dreta";
  const { x, y, frase, teCostat } = situa(lloc, costat);

  return {
    color,
    lloc,
    costat,
    x,
    y,
    frase,
    carta: c,
    perLloc: { proposit: primer, palau, rao: raoLloc },
    perColor: { proposit: ultim, raons: raonsDelColor(convidat, c, color, ultim) },
    perCostat: !teCostat
      ? null
      : c.yang
        ? "Vas néixer en un any yang, i el yang és el costat esquerre."
        : "Vas néixer en un any yin, i el yin és el costat dret.",
  };
}
