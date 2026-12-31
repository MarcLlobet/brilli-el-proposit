import { BRILLIS, type Color } from "./brillis.ts";

/** Una làmina és un text de 35 × 16 lletres: una per brilli, i un punt on ja no n’hi ha. */
export type Lamina = string;
export type Estoc = Record<Color, number>;

export const COLUMNES = 16;
export const BUIT = ".";
export const COLORS = Object.keys(BRILLIS) as Color[];

export const LLETRA: Record<Color, string> = {
  plata: "S", fucsia: "F", rosa: "r", vermell: "V", granat: "N", taronja: "O", daurat: "D", marro: "M",
  llima: "l", verd: "G", maragda: "E", turquesa: "T", texa: "A", blau: "B", lila: "L",
};
const COLOR = Object.fromEntries(COLORS.map((c) => [LLETRA[c], c])) as Record<string, Color | undefined>;

/** undefined si en aquell lloc no hi ha brilli */
export const colorDe = (lletra: string | undefined) => COLOR[lletra ?? BUIT];

/** La làmina de debò, transcrita brilli per brilli de la foto. */
export const LAMINA_INICIAL: Lamina = `
DSlTSrlTTTLGLSrr
DSVSSGSASSDSSFrL
TSlSSLFrrGSTlSSG
lrrlLSSLFLFGFDSl
STSFLLSSDFlVLLlS
STGGSGrllrFLSSFG
SGlLTTFlSGDDSDTS
TTFLSFFVFGSGGLSl
rGLVlFTDGGDSSDFG
VTSGTGFGLVTGSTSL
DLFSSFrSSSSFVSFl
LlGFSDrSSSFTSSGr
TGlSlSSFSTlVSFFl
NlSlTLDSFSllGFFV
TTSlSLSSTGSlTESS
FFSFFSFSSVSSFGrD
lGTFSGTGTLDLSSVD
FSSDSGGrVGLFDFVr
GSSSDSTSSSLrTSST
lSVOSGGGlFDDSSVF
SLVSDFSSrGFSSLGB
TTSLSGFGGTlGSFGD
rlSMVTDrFDFALSTl
SVVFLLLDlLFlLrVL
TSVLVSSSSSSlrDSL
SVGSSSSSFlDFTSSL
SFLLFDDGVFrVVSGL
LLFFLFFSLSDSTFTF
TlFTSTGMMGSTLrGS
DSSVSFFSLSGFFTTF
VDlFDSlLVFLFLTSF
VFrLSTTTGDFSLSTS
rlSlLFFSSFFMGrFF
FSSFTSlDMFrTlSlG
SFVLTFLVSlTBGrlS
`.replaceAll("\n", "");

export const MIDA = LAMINA_INICIAL.length;
export const LAMINA_BUIDA: Lamina = BUIT.repeat(MIDA);

export const files = (lamina: Lamina) =>
  Array.from({ length: MIDA / COLUMNES }, (_, i) => lamina.slice(i * COLUMNES, (i + 1) * COLUMNES));

export function compta(lamina: Lamina): Estoc {
  const estoc = Object.fromEntries(COLORS.map((c) => [c, 0])) as Estoc;
  for (const lletra of lamina) {
    const color = colorDe(lletra);
    if (color) estoc[color]++;
  }
  return estoc;
}

/** Canvis per posició: { 17: "." } treu el brilli 17. */
export type Canvis = Record<number, string>;

export const aplica = (lamina: Lamina, canvis: Canvis): Lamina =>
  [...lamina].map((lletra, i) => canvis[i] ?? lletra).join("");
