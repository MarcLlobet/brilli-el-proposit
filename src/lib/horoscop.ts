import type { Animal, Element } from "./astres.ts";
import type { Color } from "./brillis.ts";

/** Color de cada element. El blau fosc va a part: n’hi ha massa pocs per repartir-lo. */
export const COLORS_DE: Record<Element, Color[]> = {
  fusta: ["verd", "llima", "maragda"],
  foc: ["fucsia", "vermell", "lila", "rosa", "granat"],
  terra: ["daurat", "marro", "taronja"],
  metall: ["plata"],
  aigua: ["turquesa", "texa", "blau"],
};

export const elementDe = (color: Color) =>
  (Object.keys(COLORS_DE) as Element[]).find((e) => COLORS_DE[e].includes(color))!;

export const AMB_ARTICLE: Record<Element, string> = {
  fusta: "la fusta",
  foc: "el foc",
  terra: "la terra",
  metall: "el metall",
  aigua: "l’aigua",
};

export const deElement = (e: Element) => (e === "aigua" ? "d’aigua" : `de ${e}`);

/** Com li prova a cada animal un any de la Cabra. */
export const AMB_LA_CABRA: Record<Animal, string> = {
  rata: "La Rata i la Cabra es fan la guitza per tradició. Aquest any, si una cosa sembla massa fàcil, llegeix la lletra petita.",
  bou: "El Bou és just a l’altra banda de la roda, i això vol dir any de sotragades. Bona notícia: res del que volies canviar no es quedarà quiet.",
  tigre:
    "El Tigre i la Cabra no es busquen ni es molesten. Ningú no t’obrirà les portes, però tampoc no te les tancarà: empeny.",
  conill:
    "El Conill fa colla amb la Cabra. Any de vent a favor: demana les coses, que te les diran que sí.",
  drac: "Tant el Drac com la Cabra són de terra, i tossuts. Avançaràs quan deixis de voler tenir raó.",
  serp: "La Serp dona foc a la terra de la Cabra. Faràs molta llum per als altres; guarda-te’n una mica per a tu.",
  cavall:
    "El Cavall és l’amic secret de la Cabra. Algú t’ajudarà sense dir-t’ho: estigues al cas de qui et treu les pedres del camí.",
  cabra:
    "Torna el teu animal, i això només passa cada dotze anys. A la Xina es considera un any delicat, i la protecció de tota la vida és portar una cosa vermella.",
  mona: "La Mona s’avorreix a l’any tranquil de la Cabra. Aprofita-ho: acaba una de les set coses que tens començades.",
  gall: "El Gall treu profit de la terra de la Cabra. Any de recollir, sempre que surtis del llit abans que els altres.",
  gos: "El Gos i la Cabra es discuteixen per veure qui cuida qui. Aquest any, deixa’t cuidar.",
  porc: "El Porc fa colla amb la Cabra. És dels tres animals amb més sort del 2027: compra un número i convida qui tinguis al costat.",
};

/** Lectura de la cara per edats: cada any de vida cau en un punt del rostre. */
export function edatALaCara(edat: number) {
  if (edat < 15) return "les orelles, on es guarda la infància";
  if (edat <= 30) return "el front, on es decideix cap a on tires";
  if (edat <= 34) return "les celles, que és on es veu amb qui comptes";
  if (edat <= 40) return "els ulls, els anys de veure-hi clar";
  if (edat <= 50) return "el nas i els pòmuls, els anys de recollir";
  if (edat <= 60) return "la boca, els anys de dir la teva";
  return "la barbeta, on descansa tot el que has après";
}

export const RAO_BLAU =
  "De blau fosc n’hi ha poquíssims. Són per a qui fa anys tocant a Cap d’Any, com tu, que sempre has hagut de compartir la festa.";
