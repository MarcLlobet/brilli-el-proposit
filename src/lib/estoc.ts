import { BUIT, colorDe, compta, LAMINA_INICIAL, talla, type Estoc, type Lamina } from "./lamina.ts";
import { llegeixPosat, type Nit, type Posat } from "./posats.ts";

/**
 * Les làmines tal com estan ara, en un gist públic.
 * Els convidats només les llegeixen; les escriu qui reparteix, des de /taulell i amb la seva clau.
 */
const USUARI = "MarcLlobet";
const FITXER = "brillis.json";
const API = "https://api.github.com";
const CLAU_ID = "brilli-gist";

type Desat = { lamines?: unknown; lamina?: unknown; posats?: unknown } & Partial<
  Record<keyof Estoc, unknown>
>;

/** Quan només se saben les quantitats, es buida la làmina de baix a dalt fins que quadren. */
function desDeQuantitats(quantitats: Desat): Lamina {
  const queden = new Map<string, number>();
  const ara = [...LAMINA_INICIAL.inicial].map((lletra) => {
    const n = queden.get(lletra) ?? Number(quantitats[colorDe(lletra)!] ?? 0);
    queden.set(lletra, n - 1);
    return n > 0 ? lletra : BUIT;
  });
  return { ...LAMINA_INICIAL, ara: ara.join("") };
}

/** Un text de «mida» lletres vàlides, encara que algú hagi editat el gist a mà. */
function neteja(files: unknown, columnes: number, mida: number) {
  const f = Array.isArray(files) ? (files as unknown[]) : [];
  return Array.from({ length: mida }, (_, i) => {
    const fila = f[Math.floor(i / columnes)];
    const lletra = typeof fila === "string" ? fila[i % columnes] : undefined;
    return lletra && colorDe(lletra) ? lletra : BUIT;
  }).join("");
}

export function interpreta(text: string): Lamina[] {
  const dades = JSON.parse(text) as Desat;
  if (Array.isArray(dades.lamines))
    return (dades.lamines as Partial<Record<keyof Lamina, unknown>>[]).map((l, k) => {
      const columnes = Math.min(Math.max(Math.trunc(Number(l.columnes)) || 16, 1), 100);
      const mida =
        columnes * Math.max(...[l.ara, l.inicial].map((f) => (Array.isArray(f) ? f.length : 0)));
      return {
        id: typeof l.id === "string" ? l.id : `làmina ${k + 1}`,
        columnes,
        ara: neteja(l.ara, columnes, mida),
        inicial: neteja(l.inicial ?? l.ara, columnes, mida),
      };
    });
  // Formats de les primeres versions: una sola làmina, o només quantitats.
  const { columnes, inicial } = LAMINA_INICIAL;
  return [
    Array.isArray(dades.lamina)
      ? { ...LAMINA_INICIAL, ara: neteja(dades.lamina, columnes, inicial.length) }
      : desDeQuantitats(dades),
  ];
}

export const interpretaNit = (text: string): Nit => {
  const { posats } = JSON.parse(text) as Desat;
  return {
    lamines: interpreta(text),
    posats: Array.isArray(posats)
      ? posats
          .map((p) => llegeixPosat((p ?? {}) as Partial<Record<keyof Posat, unknown>>))
          .filter((p) => p !== null)
      : [],
  };
};

/** Les quantitats hi són per llegir-les; les que manen són les làmines. */
export const escriu = (lamines: Lamina[], posats: Posat[] = []) =>
  `${JSON.stringify(
    {
      ...compta(lamines),
      lamines: lamines.map((l) => ({
        ...l,
        ara: talla(l.ara, l.columnes),
        inicial: talla(l.inicial, l.columnes),
      })),
      posats,
    },
    null,
    2,
  )}\n`;

interface Gist {
  id: string;
  files: Record<string, { raw_url: string; content?: string; truncated?: boolean } | undefined>;
}

const memoria = {
  get id() {
    try {
      return localStorage.getItem(CLAU_ID);
    } catch {
      return null;
    }
  },
  set id(id: string | null) {
    try {
      if (id) localStorage.setItem(CLAU_ID, id);
    } catch {
      /* sense emmagatzematge */
    }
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

const ULTIM = "brilli-lamines";
let recent: { nit: Nit; quan: number } | null = null;

/**
 * Lectura dels convidats, sense clau. Si no hi ha connexió val l’últim que va dir el taulell;
 * null només si no se n’ha sabut mai res.
 */
export async function llegeixNit(): Promise<Nit | null> {
  if (recent && Date.now() - recent.quan < 20_000) return recent.nit;
  const nit = await consultaGist();
  try {
    if (!nit) return interpretaNit(localStorage.getItem(ULTIM) ?? "");
    localStorage.setItem(ULTIM, escriu(nit.lamines, nit.posats));
  } catch {
    if (!nit) return null;
  }
  recent = { nit, quan: Date.now() };
  return nit;
}

export const llegeixLamines = async () => (await llegeixNit())?.lamines ?? null;

async function consultaGist(): Promise<Nit | null> {
  try {
    const gist = await busca();
    // L’adreça porta la versió, o sigui que mai no ve d’una còpia antiga.
    return gist ? interpretaNit(await text(gist.files[FITXER]!.raw_url)) : null;
  } catch {
    // GitHub limita les consultes anònimes per xarxa: l’adreça directa no té límit, però pot anar uns minuts endarrerida.
    if (!memoria.id) return null;
    try {
      return interpretaNit(
        await text(`https://gist.githubusercontent.com/${USUARI}/${memoria.id}/raw/${FITXER}`),
      );
    } catch {
      return null;
    }
  }
}

const ambClau = (clau: string): RequestInit => ({
  headers: { Authorization: `Bearer ${clau}`, Accept: "application/vnd.github+json" },
});

const cos = ({ lamines, posats }: Nit) => ({ [FITXER]: { content: escriu(lamines, posats) } });

/** Lectura de qui reparteix. Si el gist encara no existeix, el crea. */
export async function obreNit(clau: string): Promise<{ id: string; nit: Nit }> {
  const init = ambClau(clau);
  const id = (await busca(init))?.id;
  if (id) {
    const gist = JSON.parse(await text(`${API}/gists/${id}`, init)) as Gist;
    return { id, nit: interpretaNit(gist.files[FITXER]!.content!) };
  }
  const nit: Nit = { lamines: [LAMINA_INICIAL], posats: [] };
  const creat = JSON.parse(
    await text(`${API}/gists`, {
      ...init,
      method: "POST",
      body: JSON.stringify({
        description: "Brillis que queden per a Cap d’Any",
        public: true,
        files: cos(nit),
      }),
    }),
  ) as Gist;
  memoria.id = creat.id;
  return { id: creat.id, nit };
}

export const desaNit = (clau: string, id: string, nit: Nit) =>
  text(`${API}/gists/${id}`, {
    ...ambClau(clau),
    method: "PATCH",
    body: JSON.stringify({ files: cos(nit) }),
  });
