import { BUIT, colorDe, compta, LAMINA_INICIAL, talla, type Estoc, type Lamina } from "./lamina.ts";

/**
 * Les làmines tal com estan ara, en un gist públic.
 * Els convidats només les llegeixen; les escriu qui reparteix, des de /taulell i amb la seva clau.
 */
const USUARI = "MarcLlobet";
const FITXER = "brillis.json";
const API = "https://api.github.com";
const CLAU_ID = "brilli-gist";

type Desat = { lamines?: unknown; lamina?: unknown } & Partial<Record<keyof Estoc, unknown>>;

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

/** Les quantitats hi són per llegir-les; les que manen són les làmines. */
export const escriu = (lamines: Lamina[]) =>
  `${JSON.stringify(
    {
      ...compta(lamines),
      lamines: lamines.map((l) => ({
        ...l,
        ara: talla(l.ara, l.columnes),
        inicial: talla(l.inicial, l.columnes),
      })),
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
let recent: { lamines: Lamina[]; quan: number } | null = null;

/**
 * Lectura dels convidats, sense clau. Si no hi ha connexió val l’últim que va dir el taulell;
 * null només si no se n’ha sabut mai res.
 */
export async function llegeixLamines(): Promise<Lamina[] | null> {
  if (recent && Date.now() - recent.quan < 20_000) return recent.lamines;
  const lamines = await consultaGist();
  try {
    if (!lamines) return interpreta(localStorage.getItem(ULTIM) ?? "");
    localStorage.setItem(ULTIM, escriu(lamines));
  } catch {
    if (!lamines) return null;
  }
  recent = { lamines, quan: Date.now() };
  return lamines;
}

async function consultaGist(): Promise<Lamina[] | null> {
  try {
    const gist = await busca();
    // L’adreça porta la versió, o sigui que mai no ve d’una còpia antiga.
    return gist ? interpreta(await text(gist.files[FITXER]!.raw_url)) : null;
  } catch {
    // GitHub limita les consultes anònimes per xarxa: l’adreça directa no té límit, però pot anar uns minuts endarrerida.
    if (!memoria.id) return null;
    try {
      return interpreta(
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

const cos = (lamines: Lamina[]) => ({ [FITXER]: { content: escriu(lamines) } });

/** Lectura de qui reparteix. Si el gist encara no existeix, el crea. */
export async function obreLamines(clau: string): Promise<{ id: string; lamines: Lamina[] }> {
  const init = ambClau(clau);
  const id = (await busca(init))?.id;
  if (id) {
    const gist = JSON.parse(await text(`${API}/gists/${id}`, init)) as Gist;
    return { id, lamines: interpreta(gist.files[FITXER]!.content!) };
  }
  const creat = JSON.parse(
    await text(`${API}/gists`, {
      ...init,
      method: "POST",
      body: JSON.stringify({
        description: "Brillis que queden per a Cap d’Any",
        public: true,
        files: cos([LAMINA_INICIAL]),
      }),
    }),
  ) as Gist;
  memoria.id = creat.id;
  return { id: creat.id, lamines: [LAMINA_INICIAL] };
}

export const desaLamines = (clau: string, id: string, lamines: Lamina[]) =>
  text(`${API}/gists/${id}`, {
    ...ambClau(clau),
    method: "PATCH",
    body: JSON.stringify({ files: cos(lamines) }),
  });
