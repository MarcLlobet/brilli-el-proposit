"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Brillat } from "@/components/Brillat";
import { Gemma } from "@/components/Gemma";
import { BRILLIS, type Color } from "@/lib/brillis";
import { aplica, COLORS, desaEstoc, obreEstoc, totalBrillis, type Estoc, type Moviments } from "@/lib/estoc";
import s from "./taulell.module.css";

const CLAU = "brilli-clau";
const CREA_CLAU =
  "https://github.com/settings/personal-access-tokens/new?name=Brillis&description=Taulell+de+brillis+de+Cap+d%27Any&expires_in=2&gists=write";

const PENDENTS = "brilli-pendents";

function llegeixPendents(): Moviments {
  try {
    return JSON.parse(localStorage.getItem(PENDENTS) ?? "{}") as Moviments;
  } catch {
    return {};
  }
}

const suma = (a: Moviments, b: Moviments, signe: 1 | -1): Moviments =>
  Object.fromEntries(COLORS.map((c) => [c, (a[c] ?? 0) + signe * (b[c] ?? 0)]).filter(([, n]) => n !== 0));

export function Taulell() {
  const [clau, setClau] = useState<string | null>(null);
  const [id, setId] = useState("");
  /** El que hi ha al gist */
  const [desat, setDesat] = useState<Estoc | null>(null);
  /** El que s’ha donat i encara no hi és. Sobreviu a recarregar la pàgina i a quedar-se sense cobertura. */
  const [pendents, setPendents] = useState<Moviments>({});
  const [avis, setAvis] = useState("");
  const base = useRef<{ estoc: Estoc; quan: number } | null>(null);
  const cua = useRef<Moviments>({});
  const desant = useRef(false);

  function posaCua(m: Moviments) {
    cua.current = m;
    localStorage.setItem(PENDENTS, JSON.stringify(m));
    setPendents(m);
  }

  function posaBase(estoc: Estoc) {
    base.current = { estoc, quan: Date.now() };
    setDesat(estoc);
  }

  async function obre(novaClau: string) {
    setAvis("Obrint el gist…");
    try {
      const obert = await obreEstoc(novaClau);
      localStorage.setItem(CLAU, novaClau);
      posaCua(llegeixPendents());
      posaBase(obert.estoc);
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

  /** Porta els moviments al gist, d’un en un, i es torna a posar al dia si algú l’ha tocat des d’un altre lloc. */
  async function sincronitza() {
    if (desant.current || !clau || !base.current) return;
    desant.current = true;
    try {
      if (Date.now() - base.current.quan > 15_000) posaBase((await obreEstoc(clau)).estoc);
      while (Object.keys(cua.current).length) {
        const ara = cua.current;
        const nou = aplica(base.current.estoc, ara);
        await desaEstoc(clau, id, nou);
        posaBase(nou);
        posaCua(suma(cua.current, ara, -1));
      }
      setAvis("");
    } catch {
      if (Object.keys(cua.current).length) setAvis("Sense connexió. Continua donant brillis: ho apunto i ho desaré quan torni.");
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

  const estoc = desat && aplica(desat, pendents);

  function mou(color: Color, quant: number) {
    posaCua(suma(cua.current, { [color]: quant }, 1));
    void sincronitza();
  }

  function buida(color: Color, queden: number) {
    if (confirm(`Segur que no queda cap brilli ${BRILLIS[color].nom}? El taulell encara en compta ${queden}.`)) mou(color, -queden);
  }

  function entra(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nova = String(new FormData(e.currentTarget).get("clau")).trim();
    if (nova) void obre(nova);
  }

  if (!estoc)
    return (
      <form onSubmit={entra} className={s.entrada}>
        <h1><Brillat text="El taulell dels brillis" colors={["fucsia", "turquesa", "verd"]} /></h1>
        <p>Aquí restes cada brilli que dones, i la web deixa de repartir els colors que s’acaben.</p>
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

  return (
    <>
      <h1><Brillat text={`En queden ${totalBrillis(estoc)}`} colors={["fucsia"]} /></h1>
      <p className={s.avis} role="status">{avis || "Toca el color que acabes de donar, sigui quin sigui el que t’han demanat."}</p>
      <ul className={s.colors}>
        {COLORS.map((c) => {
          const nom = BRILLIS[c].nom.replace(/^de /, "");
          return (
            <li key={c} data-buit={estoc[c] === 0 || undefined}>
              <button className={s.dona} onClick={() => mou(c, -1)} disabled={estoc[c] === 0} aria-label={`Dona un brilli ${BRILLIS[c].nom}. En queden ${estoc[c]}`}>
                <Gemma color={c} />
                <span>{nom}</span>
                <b>{estoc[c]}</b>
              </button>
              <button className={s.torna} onClick={() => buida(c, estoc[c])} disabled={estoc[c] === 0} aria-label={`No queda cap brilli ${BRILLIS[c].nom}`}>Cap</button>
              <button className={s.torna} onClick={() => mou(c, 1)} aria-label={`Torna un brilli ${BRILLIS[c].nom}`}>+1</button>
            </li>
          );
        })}
      </ul>
      <p><a href={`https://gist.github.com/${id}`} target="_blank" rel="noreferrer">Obre el gist</a> per corregir els números de cop. Aquí es posen al dia sols.</p>
    </>
  );
}
