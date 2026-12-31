"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Brillat } from "@/components/Brillat";
import { Gemma } from "@/components/Gemma";
import { BRILLIS, type Color } from "@/lib/brillis";
import { desaLamines, obreLamines } from "@/lib/estoc";
import {
  aplica, BUIT, COLORS, compta, LLETRA, senseCanvis, suma, total, type Canvis, type Lamina,
} from "@/lib/lamina";
import { Escaner } from "./Escaner";
import { Full } from "./Full";
import s from "./taulell.module.css";

const CLAU = "brilli-clau";
const PENDENTS = "brilli-pendents-2";
const CREA_CLAU =
  "https://github.com/settings/personal-access-tokens/new?name=Brillis&description=Taulell+de+brillis+de+Cap+d%27Any&expires_in=2&gists=write";

type Eina = "treu" | "torna" | Color;

function llegeixPendents(): Canvis {
  try {
    return JSON.parse(localStorage.getItem(PENDENTS) ?? "{}") as Canvis;
  } catch {
    return {};
  }
}

export function Taulell() {
  const [clau, setClau] = useState<string | null>(null);
  const [id, setId] = useState("");
  /** El que hi ha al gist */
  const [desada, setDesada] = useState<Lamina[] | null>(null);
  /** El que s’ha tocat i encara no hi és. Sobreviu a recarregar la pàgina i a quedar-se sense cobertura. */
  const [pendents, setPendents] = useState<Canvis>({});
  const [desfer, setDesfer] = useState<Canvis[]>([]);
  const [eina, setEina] = useState<Eina>("treu");
  /** Quina làmina s’escaneja: una de nova, o una que ja hi és i se substitueix */
  const [escaneja, setEscaneja] = useState<"nova" | string | null>(null);
  const [avis, setAvis] = useState("");
  const base = useRef<{ lamines: Lamina[]; quan: number } | null>(null);
  const cua = useRef<Canvis>({});
  const desant = useRef(false);

  function posaCua(m: Canvis) {
    cua.current = m;
    localStorage.setItem(PENDENTS, JSON.stringify(m));
    setPendents(m);
  }

  function posaBase(lamines: Lamina[]) {
    base.current = { lamines, quan: Date.now() };
    setDesada(lamines);
  }

  async function obre(novaClau: string) {
    setAvis("Obrint el gist…");
    try {
      const obert = await obreLamines(novaClau);
      localStorage.setItem(CLAU, novaClau);
      posaCua(llegeixPendents());
      posaBase(obert.lamines);
      setClau(novaClau);
      setId(obert.id);
      setAvis("");
    } catch (e) {
      const codi = (e as Error).message;
      if (codi === "401") localStorage.removeItem(CLAU);
      setAvis(
        codi === "401" ? "GitHub no reconeix aquesta clau. Copia-la sencera o crea’n una de nova."
        : codi === "403" || codi === "404" ? "La clau no té permís per escriure gists. Crea’n una amb l’enllaç d’aquí sota."
        : "No hi ha connexió amb GitHub. Torna-ho a provar.",
      );
    }
  }

  useEffect(() => {
    const desada = localStorage.getItem(CLAU);
    if (desada) void obre(desada);
  }, []);

  /** Porta els canvis al gist i es torna a posar al dia si algú l’ha tocat des d’un altre lloc. */
  async function sincronitza() {
    if (desant.current || !clau || !base.current) return;
    desant.current = true;
    try {
      if (Date.now() - base.current.quan > 15_000) posaBase((await obreLamines(clau)).lamines);
      while (!senseCanvis(cua.current)) {
        const ara = cua.current;
        const noves = aplica(base.current.lamines, ara);
        await desaLamines(clau, id, noves);
        posaBase(noves);
        // Els canvis es poden repetir sense perill: si se n’ha fet cap mentre es desava, tornen a passar tots.
        if (cua.current === ara) posaCua({});
      }
      setAvis("");
    } catch {
      if (!senseCanvis(cua.current)) setAvis("Sense connexió. Continua: els canvis queden apuntats i es desaran quan torni.");
    }
    desant.current = false;
  }

  useEffect(() => {
    if (!clau) return;
    const torna = () => {
      if (document.visibilityState === "visible") void sincronitza();
    };
    torna();
    const cada = setInterval(torna, 20_000);
    window.addEventListener("online", torna);
    document.addEventListener("visibilitychange", torna);
    return () => {
      clearInterval(cada);
      window.removeEventListener("online", torna);
      document.removeEventListener("visibilitychange", torna);
    };
  }, [clau, id]);

  const lamines = desada === null ? null : aplica(desada, pendents);
  const actuals = () => aplica(base.current!.lamines, cua.current);

  /** Tot canvi passa per aquí: es veu a l’instant, es pot desfer i va cap al gist. */
  function canvia(canvis: Canvis, enrere?: Canvis) {
    if (enrere) setDesfer((d) => [...d.slice(-49), enrere]);
    posaCua(suma(cua.current, canvis));
    void sincronitza();
  }

  function posa(l: Lamina, lletres: [number, string][]) {
    const ara = actuals().find((x) => x.id === l.id)?.ara ?? "";
    const nous = lletres.filter(([i, lletra]) => ara[i] !== lletra);
    if (!nous.length) return;
    const clauDe = (i: number) => `${l.id}:${i}`;
    canvia(
      { brillis: Object.fromEntries(nous.map(([i, lletra]) => [clauDe(i), lletra])) },
      { brillis: Object.fromEntries(nous.map(([i]) => [clauDe(i), ara[i]!])) },
    );
  }

  const pinta = (l: Lamina, caselles: number[]) =>
    posa(l, caselles.map((i) => [i, eina === "treu" ? BUIT : eina === "torna" ? l.inicial[i]! : LLETRA[eina]]));

  const treuLamina = (l: Lamina) => canvia({ tretes: [l.id] }, { noves: [actuals().find((x) => x.id === l.id)!] });

  function escanejada(columnes: number, text: string) {
    const vella = actuals().find((l) => l.id === escaneja);
    const nova: Lamina = { id: Date.now().toString(36), columnes, inicial: text, ara: text };
    canvia(
      { noves: [nova], tretes: vella ? [vella.id] : [] },
      { noves: vella ? [vella] : [], tretes: [nova.id] },
    );
    setEscaneja(null);
    setEina("treu");
  }

  function desfes() {
    const ultim = desfer.at(-1);
    if (!ultim) return;
    setDesfer(desfer.slice(0, -1));
    canvia(ultim);
  }

  function entra(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nova = String(new FormData(e.currentTarget).get("clau")).trim();
    if (nova) void obre(nova);
  }

  if (!lamines)
    return (
      <form onSubmit={entra} className={s.entrada}>
        <h1><Brillat text="El taulell dels brillis" colors={["fucsia", "turquesa", "verd"]} /></h1>
        <p>Aquí hi ha la teva làmina. Treu cada brilli que donis, i la web només repartirà el que quedi.</p>
        <label>
          Clau de GitHub
          <input name="clau" type="password" autoComplete="off" spellCheck={false} />
        </label>
        <button className="boto">Obre el taulell</button>
        {avis && <p role="status">{avis}</p>}
        <p>
          <a href={CREA_CLAU} target="_blank" rel="noreferrer">Crea la clau a GitHub</a>. Només pot tocar gists, caduca en dos dies i no surt d’aquest mòbil.
        </p>
      </form>
    );

  if (escaneja)
    return <Escaner nova={escaneja === "nova"} accepta={escanejada} tanca={() => setEscaneja(null)} />;

  const estoc = compta(lamines);

  return (
    <>
      <h1><Brillat text={`En queden ${total(estoc)}`} colors={["fucsia"]} /></h1>
      <p className={s.avis} role="status">{avis || AJUDA(eina)}</p>

      {lamines.map((l) => (
        <section key={l.id}>
          <Full text={l.ara} columnes={l.columnes} pinta={(caselles) => pinta(l, caselles)} />
          <div className={s.tot}>
            <button className="enllac" onClick={() => posa(l, [...l.ara].map((_, i) => [i, BUIT]))}>Treu-los tots</button>
            <button className="enllac" onClick={() => posa(l, [...l.inicial].map((lletra, i) => [i, lletra]))}>Com al principi</button>
            <button className="enllac" onClick={() => setEscaneja(l.id)}>Torna-la a fotografiar</button>
            {lamines.length > 1 && <button className="enllac" onClick={() => treuLamina(l)}>Elimina la làmina</button>}
          </div>
        </section>
      ))}

      <div className={s.afegeix}>
        <button className="boto" onClick={() => setEscaneja("nova")}>Afegeix una làmina amb una foto</button>
        <a href={`https://gist.github.com/${id}`} target="_blank" rel="noreferrer">Obre el gist</a>
      </div>

      <div className={s.eines}>
        <div className={s.modes}>
          <button aria-pressed={eina === "treu"} onClick={() => setEina("treu")}>Treu</button>
          <button aria-pressed={eina === "torna"} onClick={() => setEina("torna")}>Torna</button>
          <button onClick={desfes} disabled={!desfer.length}>Desfés</button>
        </div>
        <div className={s.paleta}>
          {COLORS.map((c) => (
            <button key={c} aria-pressed={eina === c} onClick={() => setEina(c)} aria-label={`Pinta brillis ${BRILLIS[c].nom}. En queden ${estoc[c]}`}>
              <Gemma color={c} />
              {estoc[c]}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

const AJUDA = (eina: Eina) =>
  eina === "treu" ? "Toca el brilli que has donat. Per treure’n uns quants, passa-hi el dit de costat."
  : eina === "torna" ? "Toca un forat i hi torna el brilli que hi havia. També pots passar-hi el dit."
  : `Tot el que toquis serà ${BRILLIS[eina].nom}.`;
