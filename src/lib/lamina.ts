import type { Color } from "./brillis.ts";

const LLETRA: Record<string, Color> = {
  S: "plata", F: "fucsia", r: "rosa", V: "vermell", N: "granat", O: "taronja", D: "daurat", M: "marro",
  l: "llima", G: "verd", E: "maragda", T: "turquesa", A: "texa", B: "blau", L: "lila",
};

/** La làmina de debò, transcrita brilli per brilli de la foto. */
export const LAMINA: Color[][] = `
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
`.trim().split("\n").map((fila) => [...fila].map((c) => LLETRA[c]!));
