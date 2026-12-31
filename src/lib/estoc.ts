import { BRILLIS, type Color } from "./brillis.ts";
import { LAMINA } from "./lamina.ts";

/**
 * Quants brillis queden de cada color, en un gist públic.
 * Els convidats només el llegeixen; l’escriu qui reparteix, des de /taulell i amb la seva clau.
 */
export type Estoc = Record<Color, number>;

const USUARI = "MarcLlobet";
const FITXER = "brillis.json";
const API = "https://api.github.com";
const CLAU_ID = "brilli-gist";

export const COLORS = Object.keys(BRILLIS) as Color[];

/** El que hi ha a la làmina sencera. Es corregeix des del taulell. */
export const ESTOC_INICIAL = Object.fromEntries(
  COLORS.map((c) => [c, LAMINA.flat().filter((x) => x === c).length]),
) as Estoc;

export const totalBrillis = (e: Estoc) => COLORS.reduce((t, c) => t + e[c], 0);

export function interpreta(text: string): Estoc {
  const dades = JSON.parse(text) as Partial<Record<Color, unknown>>;
  return Object.fromEntries(
    COLORS.map((c) => {
      const n = Number(dades[c]);
      return [c, Number.isInteger(n) && n > 0 ? n : 0];
    }),
  ) as Estoc;
}

interface Gist {
  id: string;
  files: Record<string, { raw_url: string; content?: string; truncated?: boolean } | undefined>;
}

const memoria = {
  get id() {
    try { return localStorage.getItem(CLAU_ID); } catch { return null; }
  },
  set id(id: string | null) {
    try { if (id) localStorage.setItem(CLAU_ID, id); } catch { /* sense emmagatzematge */ }
  },
};

async function text(url: string, init?: RequestInit) {
  const r = await fetch(url, { cache: "no-store", ...init });
  if (!r.ok) throw new Error(String(r.status));
  return r.text();
}

async function busca(init?: RequestInit): Promise<Gist | undefined> {
  const gists = JSON.parse(await text(`${API}/users/${USUARI}/gists?per_page=100`, init)) as Gist[];
  const gist = gists.find((g) => g.files[FITXER]);
  if (gist) memoria.id = gist.id;
  return gist;
}

/** Brillis donats (−) o tornats (+) que encara no són al gist. */
export type Moviments = Partial<Record<Color, number>>;

export const aplica = (estoc: Estoc, moviments: Moviments) =>
  Object.fromEntries(COLORS.map((c) => [c, Math.max(0, estoc[c] + (moviments[c] ?? 0))])) as Estoc;

const ULTIM = "brilli-estoc";
let recent: { estoc: Estoc; quan: number } | null = null;

/**
 * Lectura dels convidats, sense clau. Si no hi ha connexió val l’últim que va dir el taulell;
 * null només si no se n’ha sabut mai res.
 */
export async function llegeixEstoc(): Promise<Estoc | null> {
  if (recent && Date.now() - recent.quan < 20_000) return recent.estoc;
  const estoc = await consultaGist();
  try {
    if (!estoc) return interpreta(localStorage.getItem(ULTIM) ?? "");
    localStorage.setItem(ULTIM, JSON.stringify(estoc));
  } catch {
    if (!estoc) return null;
  }
  recent = { estoc, quan: Date.now() };
  return estoc;
}

async function consultaGist(): Promise<Estoc | null> {
  try {
    const gist = await busca();
    // L’adreça porta la versió, o sigui que mai no ve d’una còpia antiga.
    return gist ? interpreta(await text(gist.files[FITXER]!.raw_url)) : null;
  } catch {
    // GitHub limita les consultes anònimes per xarxa: l’adreça directa no té límit, però pot anar uns minuts endarrerida.
    if (!memoria.id) return null;
    try {
      return interpreta(await text(`https://gist.githubusercontent.com/${USUARI}/${memoria.id}/raw/${FITXER}`));
    } catch {
      return null;
    }
  }
}

const ambClau = (clau: string): RequestInit => ({
  headers: { Authorization: `Bearer ${clau}`, Accept: "application/vnd.github+json" },
});

const cos = (estoc: Estoc) => ({ [FITXER]: { content: `${JSON.stringify(estoc, null, 2)}\n` } });

/** Lectura de qui reparteix. Si el gist encara no existeix, el crea. */
export async function obreEstoc(clau: string): Promise<{ id: string; estoc: Estoc }> {
  const init = ambClau(clau);
  const id = (await busca(init))?.id;
  if (id) {
    const gist = JSON.parse(await text(`${API}/gists/${id}`, init)) as Gist;
    return { id, estoc: interpreta(gist.files[FITXER]!.content!) };
  }
  const creat = JSON.parse(
    await text(`${API}/gists`, {
      ...init,
      method: "POST",
      body: JSON.stringify({ description: "Brillis que queden per a Cap d’Any", public: true, files: cos(ESTOC_INICIAL) }),
    }),
  ) as Gist;
  memoria.id = creat.id;
  return { id: creat.id, estoc: ESTOC_INICIAL };
}

export const desaEstoc = (clau: string, id: string, estoc: Estoc) =>
  text(`${API}/gists/${id}`, { ...ambClau(clau), method: "PATCH", body: JSON.stringify({ files: cos(estoc) }) });
