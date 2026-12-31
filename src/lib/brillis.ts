/** Els colors reals de la làmina de brillis. */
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
  /** El mateix color gairebé esvaït, per tenyir fons */
  vel: string;
}

export const BRILLIS: Record<Color, Brilli> = {
  plata: { nom: "de plata", gemma: "#c3ccd6", vel: "#e4e9f0" },
  fucsia: { nom: "fúcsia", gemma: "#ee2a8b", vel: "#ffe4f0" },
  rosa: { nom: "rosa", gemma: "#f78db8", vel: "#fff0f6" },
  vermell: { nom: "vermell", gemma: "#e3232c", vel: "#ffe6e1" },
  lila: { nom: "lila", gemma: "#9a55cc", vel: "#f3e6fc" },
  turquesa: { nom: "blau turquesa", gemma: "#10a9cb", vel: "#e0f7fb" },
  verd: { nom: "verd", gemma: "#4cc32b", vel: "#e9f9e2" },
  llima: { nom: "llima", gemma: "#c9d02f", vel: "#fafbda" },
  daurat: { nom: "daurat", gemma: "#ebae1e", vel: "#fff4d3" },
  blau: { nom: "blau fosc", gemma: "#1c5bdb", vel: "#e2ebff" },
  texa: { nom: "blau texà", gemma: "#3f78ae", vel: "#e6f1fb" },
  maragda: { nom: "maragda", gemma: "#0f9d6b", vel: "#e0f8ee" },
  taronja: { nom: "taronja", gemma: "#ee6a2c", vel: "#ffeee3" },
  marro: { nom: "marró", gemma: "#9c6537", vel: "#faeadb" },
  granat: { nom: "granat", gemma: "#7a1228", vel: "#ffe3e6" },
};
