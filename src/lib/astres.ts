/** Calendari xinès: animal i element de l’any, i pilars del mes i del dia. */
export type Element = "fusta" | "foc" | "terra" | "metall" | "aigua";
export type Animal =
  | "rata"
  | "bou"
  | "tigre"
  | "conill"
  | "drac"
  | "serp"
  | "cavall"
  | "cabra"
  | "mona"
  | "gall"
  | "gos"
  | "porc";

export const ELEMENTS: Element[] = ["fusta", "foc", "terra", "metall", "aigua"];
export const ANIMALS: Animal[] = [
  "rata",
  "bou",
  "tigre",
  "conill",
  "drac",
  "serp",
  "cavall",
  "cabra",
  "mona",
  "gall",
  "gos",
  "porc",
];
const ELEMENT_DE_BRANCA: Element[] = [
  "aigua",
  "terra",
  "fusta",
  "fusta",
  "terra",
  "foc",
  "foc",
  "terra",
  "metall",
  "metall",
  "terra",
  "aigua",
];

/**
 * Dia de l’any nou xinès de 1900 a 2026, comptat des del 20 de gener en base 36 (0 = 20, 1 = 21…).
 * Qui neix abans d’aquest dia encara és de l’any anterior.
 */
const ANY_NOU =
  "buj9rf5od2lath6pe3mcvj8rg4od3lash6pf4mbuj7qg5od2l9sh7pe4nbtj8qg5od1kash7qe3mbti8rg5odvk9sh7qf3lbui8rg4nc2k9ti6pe3lbuj8rg5nc2l9s";

export function anyXines(dia: number, mes: number, any: number) {
  const passats = (Date.UTC(any, mes - 1, dia) - Date.UTC(any, 0, 20)) / 864e5;
  return passats >= parseInt(ANY_NOU.charAt(any - 1900), 36) ? any : any - 1;
}

/** Primer dia aproximat de cada mes solar (de gener a desembre). */
const MES_SOLAR = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7];

const deTronc = (tronc: number) => ELEMENTS[Math.floor(tronc / 2)]!;
const modul = (n: number, m: number) => ((n % m) + m) % m;

export interface Carta {
  animal: Animal;
  /** Element de l’any: «cabra de metall» */
  element: Element;
  yang: boolean;
  /** Edat xinesa durant el 2027: es neix amb un any fet */
  edat: number;
  /** Element del dia: el que representa la persona */
  jo: Element;
  /** Quantes vegades surt cada element als signes de l’any, el mes i el dia */
  compte: Record<Element, number>;
}

export function carta(dia: number, mes: number, any: number, enguany: number): Carta {
  const lunar = anyXines(dia, mes, any);
  const troncAny = modul(lunar - 4, 10);
  const brancaAny = modul(lunar - 4, 12);
  const brancaMes = modul(dia >= MES_SOLAR[mes - 1]! ? mes : mes - 1, 12);
  const diaJulia = Math.round(Date.UTC(any, mes - 1, dia) / 864e5) + 2440588;
  const jo = deTronc(modul(diaJulia + 9, 10));

  const compte: Record<Element, number> = { fusta: 0, foc: 0, terra: 0, metall: 0, aigua: 0 };
  for (const e of [
    deTronc(troncAny),
    ELEMENT_DE_BRANCA[brancaAny]!,
    ELEMENT_DE_BRANCA[brancaMes]!,
    jo,
    ELEMENT_DE_BRANCA[modul(diaJulia + 1, 12)]!,
  ])
    compte[e]++;

  return {
    animal: ANIMALS[brancaAny]!,
    element: deTronc(troncAny),
    yang: troncAny % 2 === 0,
    edat: enguany - lunar + 1,
    jo,
    compte,
  };
}

/** Del que més falta al que menys. En cas d’empat, primer el que alimenta l’element del dia. */
export function elementsPerFalta({ jo, compte }: Carta): Element[] {
  const mare = modul(ELEMENTS.indexOf(jo) - 1, 5);
  return ELEMENTS.map((_, i) => ELEMENTS[(mare + i) % 5]!).sort((a, b) => compte[a] - compte[b]);
}
