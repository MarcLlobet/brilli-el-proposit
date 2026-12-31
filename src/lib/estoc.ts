import { aplica, BUIT, colorDe, COLUMNES, compta, files, LAMINA_INICIAL, MIDA, type Estoc, type Lamina } from "./lamina.ts";

/**
 * La làmina tal com està ara, en un gist públic.
 * Els convidats només la llegeixen; l’escriu qui reparteix, des de /taulell i amb la seva clau.
 */
const USUARI = "MarcLlobet";
const FITXER = "brillis.json";
const API = "https://api.github.com";
const CLAU_ID = "brilli-gist";

/** Quan només se saben les quantitats, es buida la làmina de baix a dalt fins que quadren. */
function desDeQuantitats(quantitats: Partial<Record<keyof Estoc, unknown>>): Lamina {
  const queden = new Map<string, number>();
  return aplica(
    LAMINA_INICIAL,
    Object.fromEntries(
      [...LAMINA_INICIAL].map((lletra, i) => {
        const n = queden.get(lletra) ?? Number(quantitats[colorDe(lletra)!] ?? 0);
        queden.set(lletra, n - 1);
        return [i, n > 0 ? lletra : BUIT];
      }),
    ),
  );
}

export function interpreta(text: string): Lamina {
  const dades = JSON.parse(text) as { lamina?: unknown } & Partial<Record<keyof Estoc, unknown>>;
  if (!Array.isArray(dades.lamina)) return desDeQuantitats(dades);
  return Array.from({ length: MIDA }, (_, i) => {
    const lletra = String((dades.lamina as unknown[])[Math.floor(i / COLUMNES)] ?? "")[i % COLUMNES];
    return lletra && colorDe(lletra) ? lletra : BUIT;
  }).join("");
}

/** Les quantitats hi són per llegir-les; la que mana és la làmina. */
export const escriu = (lamina: Lamina) =>
  `${JSON.stringify({ ...compta(lamina), lamina: files(lamina) }, null, 2)}\n`;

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

const ULTIM = "brilli-lamina";
let recent: { lamina: Lamina; quan: number } | null = null;

/**
 * Lectura dels convidats, sense clau. Si no hi ha connexió val l’últim que va dir el taulell;
 * null només si no se n’ha sabut mai res.
 */
export async function llegeixLamina(): Promise<Lamina | null> {
  if (recent && Date.now() - recent.quan < 20_000) return recent.lamina;
  const lamina = await consultaGist();
  try {
    if (!lamina) return interpreta(localStorage.getItem(ULTIM) ?? "");
    localStorage.setItem(ULTIM, escriu(lamina));
  } catch {
    if (!lamina) return null;
  }
  recent = { lamina, quan: Date.now() };
  return lamina;
}

async function consultaGist(): Promise<Lamina | null> {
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

const cos = (lamina: Lamina) => ({ [FITXER]: { content: escriu(lamina) } });

/** Lectura de qui reparteix. Si el gist encara no existeix, el crea. */
export async function obreLamina(clau: string): Promise<{ id: string; lamina: Lamina }> {
  const init = ambClau(clau);
  const id = (await busca(init))?.id;
  if (id) {
    const gist = JSON.parse(await text(`${API}/gists/${id}`, init)) as Gist;
    return { id, lamina: interpreta(gist.files[FITXER]!.content!) };
  }
  const creat = JSON.parse(
    await text(`${API}/gists`, {
      ...init,
      method: "POST",
      body: JSON.stringify({ description: "Brillis que queden per a Cap d’Any", public: true, files: cos(LAMINA_INICIAL) }),
    }),
  ) as Gist;
  memoria.id = creat.id;
  return { id: creat.id, lamina: LAMINA_INICIAL };
}

export const desaLamina = (clau: string, id: string, lamina: Lamina) =>
  text(`${API}/gists/${id}`, { ...ambClau(clau), method: "PATCH", body: JSON.stringify({ files: cos(lamina) }) });
