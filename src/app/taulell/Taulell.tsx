"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Brillat } from "@/components/Brillat";
import { Gemma } from "@/components/Gemma";
import { BRILLIS, type Color } from "@/lib/brillis";
import { COLORS, desaEstoc, obreEstoc, totalBrillis, type Estoc } from "@/lib/estoc";
import s from "./taulell.module.css";

const CLAU = "brilli-clau";
const CREA_CLAU =
  "https://github.com/settings/personal-access-tokens/new?name=Brillis&description=Taulell+de+brillis+de+Cap+d%27Any&expires_in=2&gists=write";

export function Taulell() {
  const [clau, setClau] = useState<string | null>(null);
  const [id, setId] = useState("");
  const [estoc, setEstoc] = useState<Estoc | null>(null);
  const [avis, setAvis] = useState("");
  const pendent = useRef<Estoc | null>(null);
  const desant = useRef(false);

  async function obre(novaClau: string) {
    setAvis("Obrint el gist…");
    try {
      const obert = await obreEstoc(novaClau);
      localStorage.setItem(CLAU, novaClau);
      setClau(novaClau);
      setId(obert.id);
      setEstoc(obert.estoc);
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

  /** Els tocs seguits s’ajunten: sempre hi ha com a molt una escriptura en marxa, i l’última guanya. */
  async function desa() {
    if (desant.current || !clau) return;
    desant.current = true;
    try {
      while (pendent.current) {
        const ara = pendent.current;
        await desaEstoc(clau, id, ara);
        if (pendent.current === ara) pendent.current = null;
      }
      setAvis("");
    } catch {
      setAvis("No s’ha pogut desar l’últim canvi. Es tornarà a provar amb el pròxim toc.");
    }
    desant.current = false;
  }

  function mou(color: Color, quant: number) {
    if (!estoc) return;
    const nou = { ...estoc, [color]: Math.max(0, estoc[color] + quant) };
    pendent.current = nou;
    setEstoc(nou);
    void desa();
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
      <p className={s.avis} role="status">{avis || "Toca el brilli que acabes de donar."}</p>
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
              <button className={s.torna} onClick={() => mou(c, 1)} aria-label={`Torna un brilli ${BRILLIS[c].nom}`}>+1</button>
            </li>
          );
        })}
      </ul>
      <p><a href={`https://gist.github.com/${id}`} target="_blank" rel="noreferrer">Obre el gist</a> per corregir els números de cop, i després torna a carregar aquesta pàgina.</p>
    </>
  );
}
