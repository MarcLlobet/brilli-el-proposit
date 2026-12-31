import { BRILLIS, type Color } from "./brillis.ts";
import type { Nit, Posat } from "./posats.ts";

export type Estoc = Record<Color, number>;

/** Una làmina de brillis. Cada lletra és un brilli, fila per fila; un punt, un forat. */
export interface Lamina {
  id: string;
  columnes: number;
  /** Com era quan es va afegir: serveix per tornar un brilli al seu lloc */
  inicial: string;
  ara: string;
}

export const BUIT = ".";
export const COLORS = Object.keys(BRILLIS) as Color[];

export const LLETRA: Record<Color, string> = {
  plata: "S",
  fucsia: "F",
  rosa: "r",
  vermell: "V",
  granat: "N",
  taronja: "O",
  daurat: "D",
  marro: "M",
  llima: "l",
  verd: "G",
  maragda: "E",
  turquesa: "T",
  texa: "A",
  blau: "B",
  lila: "L",
};
const COLOR = Object.fromEntries(COLORS.map((c) => [LLETRA[c], c])) as Record<
  string,
  Color | undefined
>;

/** undefined si en aquell lloc no hi ha brilli */
export const colorDe = (lletra: string | undefined) => COLOR[lletra ?? BUIT];

export const talla = (text: string, columnes: number) =>
  Array.from({ length: Math.ceil(text.length / columnes) }, (_, i) =>
    text.slice(i * columnes, (i + 1) * columnes),
  );

const DE_LA_FOTO = `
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

/** La primera làmina, transcrita brilli per brilli de la foto. */
export const LAMINA_INICIAL: Lamina = {
  id: "foto",
  columnes: 16,
  inicial: DE_LA_FOTO,
  ara: DE_LA_FOTO,
};

export const comptaText = (text: string): Estoc => {
  const estoc = Object.fromEntries(COLORS.map((c) => [c, 0])) as Estoc;
  for (const lletra of text) {
    const color = colorDe(lletra);
    if (color) estoc[color]++;
  }
  return estoc;
};
export const compta = (lamines: Lamina[]) => comptaText(lamines.map((l) => l.ara).join(""));
export const total = (e: Estoc) => COLORS.reduce((t, c) => t + e[c], 0);

/** Canvis del taulell. Aplicar-los dues vegades dona el mateix que aplicar-los una. */
export interface Canvis {
  /** «id:posició» → lletra */
  brillis?: Record<string, string>;
  noves?: Lamina[];
  tretes?: string[];
  /** Brillis donats a algú; el mateix convidat no hi surt mai dues vegades */
  posats?: Posat[];
  oblidats?: string[];
}

export const senseCanvis = (c: Canvis) =>
  !Object.keys(c.brillis ?? {}).length &&
  ![c.noves, c.tretes, c.posats, c.oblidats].some((l) => l?.length);

export function aplica(
  lamines: Lamina[],
  { brillis = {}, noves = [], tretes = [] }: Canvis,
): Lamina[] {
  const perId = new Map<string, string[]>();
  const retoca = (l: Lamina): Lamina => ({ ...l, ara: perId.get(l.id)?.join("") ?? l.ara });
  const totes = [...lamines.filter((l) => !noves.some((n) => n.id === l.id)), ...noves].filter(
    (l) => !tretes.includes(l.id),
  );
  for (const [on, lletra] of Object.entries(brillis)) {
    const tall = on.lastIndexOf(":");
    const id = on.slice(0, tall);
    const lletres = perId.get(id) ?? [...(totes.find((l) => l.id === id)?.ara ?? "")];
    const i = Number(on.slice(tall + 1));
    if (i < lletres.length) lletres[i] = lletra;
    perId.set(id, lletres);
  }
  return totes.map(retoca);
}

export const aplicaNit = ({ lamines, posats }: Nit, canvis: Canvis): Nit => {
  const { posats: nous = [], oblidats = [] } = canvis;
  return {
    lamines: aplica(lamines, canvis),
    posats: [...posats.filter((p) => !nous.some((n) => n.id === p.id)), ...nous].filter(
      (p) => !oblidats.includes(p.id),
    ),
  };
};

/** Els canvis de «b» fets a sobre dels de «a». */
export function suma(a: Canvis, b: Canvis): Canvis {
  const noves = b.noves ?? [];
  const tretes = b.tretes ?? [];
  const posats = b.posats ?? [];
  const oblidats = b.oblidats ?? [];
  return {
    brillis: { ...a.brillis, ...b.brillis },
    noves: [
      ...(a.noves ?? []).filter((l) => !noves.some((n) => n.id === l.id) && !tretes.includes(l.id)),
      ...noves,
    ],
    tretes: [
      ...new Set([...(a.tretes ?? []).filter((id) => !noves.some((n) => n.id === id)), ...tretes]),
    ],
    posats: [
      ...(a.posats ?? []).filter(
        (p) => !posats.some((n) => n.id === p.id) && !oblidats.includes(p.id),
      ),
      ...posats,
    ],
    oblidats: [
      ...new Set([
        ...(a.oblidats ?? []).filter((id) => !posats.some((n) => n.id === id)),
        ...oblidats,
      ]),
    ],
  };
}
