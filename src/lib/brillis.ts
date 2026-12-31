/** Els colors reals de la làmina de brillis, i el cartell que surt de cadascun. */
export type Color =
  | "plata"
  | "fucsia"
  | "rosa"
  | "vermell"
  | "lila"
  | "turquesa"
  | "verd"
  | "llima"
  | "daurat"
  | "blau"
  | "marro"
  | "granat"
  | "taronja"
  | "maragda"
  | "texa";

export interface Brilli {
  /** Com es diu darrere de «un brilli…» */
  nom: string;
  /** Color de la pedra */
  gemma: string;
  /** Fons del cartell */
  camp: string;
  /** To clar: la cara i el paper */
  paper: string;
  /** To fosc: els trets i la tinta */
  tinta: string;
  /** Quin dels dos tons es llegeix bé sobre el camp */
  text: "paper" | "tinta";
  /** Brilli que ressalta sobre el camp, per als punts de les i */
  punt: Color;
}

export const BRILLIS: Record<Color, Brilli> = {
  plata: {
    nom: "de plata",
    gemma: "#c3ccd6",
    camp: "#bcc5cf",
    paper: "#f3f6f9",
    tinta: "#1b2430",
    text: "tinta",
    punt: "fucsia",
  },
  fucsia: {
    nom: "fúcsia",
    gemma: "#ee2a8b",
    camp: "#d3126c",
    paper: "#ffe4f0",
    tinta: "#4a0227",
    text: "paper",
    punt: "llima",
  },
  rosa: {
    nom: "rosa",
    gemma: "#f78db8",
    camp: "#f39bbe",
    paper: "#fff0f6",
    tinta: "#5a1033",
    text: "tinta",
    punt: "vermell",
  },
  vermell: {
    nom: "vermell",
    gemma: "#e3232c",
    camp: "#c4161f",
    paper: "#ffe6e1",
    tinta: "#4b0307",
    text: "paper",
    punt: "plata",
  },
  lila: {
    nom: "lila",
    gemma: "#9a55cc",
    camp: "#7a3fa8",
    paper: "#f3e6fc",
    tinta: "#2b0b45",
    text: "paper",
    punt: "llima",
  },
  turquesa: {
    nom: "blau turquesa",
    gemma: "#10a9cb",
    camp: "#1fb0cb",
    paper: "#e0f7fb",
    tinta: "#04303b",
    text: "tinta",
    punt: "fucsia",
  },
  verd: {
    nom: "verd",
    gemma: "#4cc32b",
    camp: "#52b93a",
    paper: "#e9f9e2",
    tinta: "#0b3303",
    text: "tinta",
    punt: "fucsia",
  },
  llima: {
    nom: "llima",
    gemma: "#c9d02f",
    camp: "#cbd141",
    paper: "#fafbda",
    tinta: "#333600",
    text: "tinta",
    punt: "fucsia",
  },
  daurat: {
    nom: "daurat",
    gemma: "#ebae1e",
    camp: "#e8ae25",
    paper: "#fff4d3",
    tinta: "#442c00",
    text: "tinta",
    punt: "lila",
  },
  blau: {
    nom: "blau fosc",
    gemma: "#1c5bdb",
    camp: "#1446a8",
    paper: "#e2ebff",
    tinta: "#041a49",
    text: "paper",
    punt: "turquesa",
  },
  texa: {
    nom: "blau texà",
    gemma: "#3f78ae",
    camp: "#3a6d9f",
    paper: "#e6f1fb",
    tinta: "#0a2239",
    text: "paper",
    punt: "llima",
  },
  maragda: {
    nom: "maragda",
    gemma: "#0f9d6b",
    camp: "#1fae7d",
    paper: "#e0f8ee",
    tinta: "#03301f",
    text: "tinta",
    punt: "fucsia",
  },
  taronja: {
    nom: "taronja",
    gemma: "#ee6a2c",
    camp: "#f07f44",
    paper: "#ffeee3",
    tinta: "#4a1a00",
    text: "tinta",
    punt: "blau",
  },
  marro: {
    nom: "marró",
    gemma: "#9c6537",
    camp: "#875630",
    paper: "#faeadb",
    tinta: "#2e1704",
    text: "paper",
    punt: "turquesa",
  },
  granat: {
    nom: "granat",
    gemma: "#7a1228",
    camp: "#5f0d20",
    paper: "#ffe3e6",
    tinta: "#2a0209",
    text: "paper",
    punt: "rosa",
  },
};
