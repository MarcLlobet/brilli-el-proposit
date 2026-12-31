import { desaLamines, obreLamines } from "./estoc.ts";
import { aplica, type Canvis, type Lamina, senseCanvis, suma } from "./lamina.ts";

/**
 * L’estat del taulell, fora de React: què hi ha al gist, què falta desar-hi i què es pot desfer.
 * Els canvis es veuen a l’instant i es desen quan es pot.
 */
export interface EstatTaulell {
  id: string;
  /** null fins que s’obre amb una clau bona */
  lamines: Lamina[] | null;
  avis: string;
  potDesfer: boolean;
}

export const CLAU = "brilli-clau";
export const PENDENTS = "brilli-pendents-2";
/** Passat aquest temps, abans de desar es torna a llegir el gist per si algú l’ha tocat. */
const CADUCA = 15_000;
const CADA = 20_000;
const PASSOS = 50;

const TANCAT: EstatTaulell = { id: "", lamines: null, avis: "", potDesfer: false };

const missatge = (codi: string) => {
  if (codi === "401")
    return "GitHub no reconeix aquesta clau. Copia-la sencera o crea’n una de nova.";
  if (codi === "403" || codi === "404")
    return "La clau no té permís per escriure gists. Crea’n una amb l’enllaç d’aquí sota.";
  return "No hi ha connexió amb GitHub. Torna-ho a provar.";
};

function llegeixPendents(): Canvis {
  try {
    return JSON.parse(localStorage.getItem(PENDENTS) ?? "{}") as Canvis;
  } catch {
    return {};
  }
}

export function creaTaulell() {
  let estat = TANCAT;
  let clau = "";
  let gist: { lamines: Lamina[]; quan: number } | null = null;
  let cua: Canvis = {};
  let passos: Canvis[] = [];
  let desant = false;
  const oients = new Set<() => void>();

  function publica(canvis: Partial<EstatTaulell> = {}) {
    estat = {
      ...estat,
      ...canvis,
      lamines: gist && aplica(gist.lamines, cua),
      potDesfer: passos.length > 0,
    };
    oients.forEach((avisa) => avisa());
  }

  function posaCua(nova: Canvis) {
    cua = nova;
    localStorage.setItem(PENDENTS, JSON.stringify(nova));
  }

  async function obre(novaClau: string) {
    publica({ avis: "Obrint el gist…" });
    try {
      const { id, lamines } = await obreLamines(novaClau);
      localStorage.setItem(CLAU, novaClau);
      clau = novaClau;
      cua = llegeixPendents();
      gist = { lamines, quan: Date.now() };
      publica({ id, avis: "" });
      await sincronitza();
    } catch (e) {
      const codi = e instanceof Error ? e.message : "";
      if (codi === "401") localStorage.removeItem(CLAU);
      publica({ avis: missatge(codi) });
    }
  }

  async function sincronitza() {
    if (desant || !gist) return;
    desant = true;
    try {
      if (Date.now() - gist.quan > CADUCA) {
        gist = { lamines: (await obreLamines(clau)).lamines, quan: Date.now() };
        publica();
      }
      while (!senseCanvis(cua)) {
        const ara = cua;
        const lamines = aplica(gist.lamines, ara);
        await desaLamines(clau, estat.id, lamines);
        gist = { lamines, quan: Date.now() };
        // Els canvis es poden repetir sense perill: si se n’ha fet cap mentre es desava, tornen a passar tots.
        if (cua === ara) posaCua({});
      }
      publica({ avis: "" });
    } catch {
      if (!senseCanvis(cua))
        publica({
          avis: "Sense connexió. Continua: els canvis queden apuntats i es desaran quan torni.",
        });
    } finally {
      desant = false;
    }
  }

  /** «enrere» són els canvis que ho desfan; sense, no es pot desfer. */
  function canvia(canvis: Canvis, enrere?: Canvis) {
    if (enrere) passos = [...passos.slice(1 - PASSOS), enrere];
    posaCua(suma(cua, canvis));
    publica();
    void sincronitza();
  }

  const busca = (id: string) => estat.lamines?.find((l) => l.id === id);

  return {
    estat: () => estat,
    subscriu: (avisa: () => void) => {
      oients.add(avisa);
      return () => void oients.delete(avisa);
    },
    obre,
    sincronitza,

    /** Posa lletres en unes posicions d’una làmina; un punt hi deixa un forat. */
    posa(id: string, lletres: [number, string][]) {
      const ara = busca(id)?.ara;
      const nous = lletres.filter(([i, lletra]) => ara?.[i] !== undefined && ara[i] !== lletra);
      if (!ara || !nous.length) return;
      const perPosicio = (lletra: (i: number, nova: string) => string): Canvis => ({
        brillis: Object.fromEntries(nous.map(([i, nova]) => [`${id}:${i}`, lletra(i, nova)])),
      });
      canvia(
        perPosicio((_, nova) => nova),
        perPosicio((i) => ara[i]!),
      );
    },

    elimina(id: string) {
      const lamina = busca(id);
      if (lamina) canvia({ tretes: [id] }, { noves: [lamina] });
    },

    /** Afegeix una làmina, en lloc d’una altra si es diu quina. */
    afegeix(columnes: number, text: string, substitueix?: string | null) {
      const vella = substitueix ? busca(substitueix) : undefined;
      const id = Date.now().toString(36);
      canvia(
        { noves: [{ id, columnes, inicial: text, ara: text }], tretes: vella ? [vella.id] : [] },
        { noves: vella ? [vella] : [], tretes: [id] },
      );
    },

    desfes: () => {
      const ultim = passos.at(-1);
      if (!ultim) return;
      passos = passos.slice(0, -1);
      canvia(ultim);
    },

    /** Obre amb la clau desada i es manté al dia mentre la pàgina és oberta. */
    engega() {
      const desada = localStorage.getItem(CLAU);
      if (desada) void obre(desada);
      const torna = () => {
        if (document.visibilityState === "visible") void sincronitza();
      };
      const cada = setInterval(torna, CADA);
      window.addEventListener("online", torna);
      document.addEventListener("visibilitychange", torna);
      return () => {
        clearInterval(cada);
        window.removeEventListener("online", torna);
        document.removeEventListener("visibilitychange", torna);
      };
    },
  };
}
