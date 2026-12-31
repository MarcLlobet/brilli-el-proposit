"use client";

import { memo, useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { Brillat } from "@/components/Brillat";
import { Gemma } from "@/components/Gemma";
import { BRILLIS, type Color } from "@/lib/brillis";
import { desaLamina, obreLamina } from "@/lib/estoc";
import {
  aplica, BUIT, colorDe, COLORS, COLUMNES, compta, files, LAMINA_BUIDA, LAMINA_INICIAL, LLETRA, MIDA,
  type Canvis, type Lamina,
} from "@/lib/lamina";
import s from "./taulell.module.css";

const CLAU = "brilli-clau";
const PENDENTS = "brilli-canvis";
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
  const [desada, setDesada] = useState<Lamina | null>(null);
  /** El que s’ha tocat i encara no hi és. Sobreviu a recarregar la pàgina i a quedar-se sense cobertura. */
  const [pendents, setPendents] = useState<Canvis>({});
  const [desfer, setDesfer] = useState<Canvis[]>([]);
  const [eina, setEina] = useState<Eina>("treu");
  const [avis, setAvis] = useState("");
  const base = useRef<{ lamina: Lamina; quan: number } | null>(null);
  const cua = useRef<Canvis>({});
  const desant = useRef(false);

  function posaCua(m: Canvis) {
    cua.current = m;
    localStorage.setItem(PENDENTS, JSON.stringify(m));
    setPendents(m);
  }

  function posaBase(lamina: Lamina) {
    base.current = { lamina, quan: Date.now() };
    setDesada(lamina);
  }

  async function obre(novaClau: string) {
    setAvis("Obrint el gist…");
    try {
      const obert = await obreLamina(novaClau);
      localStorage.setItem(CLAU, novaClau);
      posaCua(llegeixPendents());
      posaBase(obert.lamina);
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
      if (Date.now() - base.current.quan > 15_000) posaBase((await obreLamina(clau)).lamina);
      while (Object.keys(cua.current).length) {
        const ara = cua.current;
        const nova = aplica(base.current.lamina, ara);
        await desaLamina(clau, id, nova);
        posaBase(nova);
        // Només queda pendent el que s’ha tocat mentre es desava.
        posaCua(Object.fromEntries(Object.entries(cua.current).filter(([i, lletra]) => ara[Number(i)] !== lletra)));
      }
      setAvis("");
    } catch {
      if (Object.keys(cua.current).length) setAvis("Sense connexió. Continua: els canvis queden apuntats i es desaran quan torni.");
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

  const lamina = desada === null ? null : aplica(desada, pendents);

  /** Tot canvi passa per aquí: es veu a l’instant, es pot desfer i va cap al gist. */
  function canvia(canvis: Canvis, recorda = true) {
    const actual = aplica(base.current!.lamina, cua.current);
    const nous = Object.entries(canvis).filter(([i, lletra]) => actual[Number(i)] !== lletra);
    if (!nous.length) return;
    if (recorda) setDesfer((d) => [...d.slice(-49), Object.fromEntries(nous.map(([i]) => [i, actual[Number(i)]!]))]);
    posaCua({ ...cua.current, ...Object.fromEntries(nous) });
    void sincronitza();
  }

  const tota = (l: Lamina) => canvia(Object.fromEntries([...l].map((lletra, i) => [i, lletra])));

  function pinta(caselles: number[]) {
    const lletra = (i: number) => (eina === "treu" ? BUIT : eina === "torna" ? LAMINA_INICIAL[i]! : LLETRA[eina]);
    canvia(Object.fromEntries(caselles.map((i) => [i, lletra(i)])));
  }

  function desfes() {
    const ultim = desfer.at(-1);
    if (!ultim) return;
    setDesfer(desfer.slice(0, -1));
    canvia(ultim, false);
  }

  function entra(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nova = String(new FormData(e.currentTarget).get("clau")).trim();
    if (nova) void obre(nova);
  }

  if (!lamina)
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

  const estoc = compta(lamina);
  const total = MIDA - lamina.split(BUIT).length + 1;

  return (
    <>
      <h1><Brillat text={`En queden ${total}`} colors={["fucsia"]} /></h1>
      <p className={s.avis} role="status">{avis || AJUDA(eina)}</p>

      <Full lamina={lamina} pinta={pinta} />

      <div className={s.tot}>
        <button className="enllac" onClick={() => tota(LAMINA_BUIDA)}>Treu-los tots</button>
        <button className="enllac" onClick={() => tota(LAMINA_INICIAL)}>Posa-la com al principi</button>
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

/** La làmina de debò. De costat, el dit pinta; amunt i avall, la pàgina es desplaça. */
function Full({ lamina, pinta }: { lamina: Lamina; pinta: (caselles: number[]) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const tras = useRef<{ des: number; mogut: boolean } | null>(null);

  function casella(e: PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    const col = Math.floor(((e.clientX - r.left) / r.width) * COLUMNES);
    const fila = Math.floor(((e.clientY - r.top) / r.height) * (MIDA / COLUMNES));
    return Math.min(Math.max(fila, 0), MIDA / COLUMNES - 1) * COLUMNES + Math.min(Math.max(col, 0), COLUMNES - 1);
  }

  /** El dit va més de pressa que els esdeveniments: s’omplen les caselles del mig. */
  function cami(a: number, b: number) {
    const [fa, ca, fb, cb] = [Math.floor(a / COLUMNES), a % COLUMNES, Math.floor(b / COLUMNES), b % COLUMNES];
    const passos = Math.max(Math.abs(fb - fa), Math.abs(cb - ca), 1);
    return Array.from({ length: passos + 1 }, (_, k) =>
      Math.round(fa + ((fb - fa) * k) / passos) * COLUMNES + Math.round(ca + ((cb - ca) * k) / passos));
  }

  return (
    <div
      ref={ref}
      className={s.full}
      role="group"
      aria-label="Làmina de brillis"
      onPointerDown={(e) => {
        tras.current = { des: casella(e), mogut: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const t = tras.current;
        const ara = casella(e);
        if (!t || ara === t.des) return;
        pinta(cami(t.des, ara));
        tras.current = { des: ara, mogut: true };
      }}
      onPointerUp={() => {
        if (tras.current && !tras.current.mogut) pinta([tras.current.des]);
        tras.current = null;
      }}
      onPointerCancel={() => { tras.current = null; }}
    >
      {files(lamina).map((fila, i) => <Fila key={i} fila={fila} />)}
    </div>
  );
}

const Fila = memo(function Fila({ fila }: { fila: string }) {
  return (
    <div className={s.fila}>
      {[...fila].map((lletra, i) => {
        const color = colorDe(lletra);
        return color ? <Gemma key={i} color={color} /> : <i key={i} />;
      })}
    </div>
  );
});
