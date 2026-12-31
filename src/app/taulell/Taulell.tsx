"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Brillat } from "@/components/Brillat";
import { accent } from "@/components/tema";
import { Gemma } from "@/components/Gemma";
import { BRILLIS, type Color } from "@/lib/brillis";
import { BUIT, COLORS, compta, LLETRA, total, type Lamina } from "@/lib/lamina";
import { descriu, posatDeLEnllac, type Posat } from "@/lib/posats";
import { creaTaulell } from "@/lib/taulell";
import { Escaner } from "./Escaner";
import { Full } from "./Full";
import s from "./taulell.module.css";

const CREA_CLAU =
  "https://github.com/settings/personal-access-tokens/new?name=Brillis&description=Taulell+de+brillis+de+Cap+d%27Any&expires_in=2&gists=write";

type Eina = "treu" | "torna" | Color;

export function Taulell() {
  const [taulell] = useState(creaTaulell);
  const { id, lamines, posats, avis, potDesfer } = useSyncExternalStore(
    taulell.subscriu,
    taulell.estat,
    taulell.estat,
  );
  const [eina, setEina] = useState<Eina>("treu");
  /** Quina làmina s’escaneja: «nova», o la que ja hi és i se substitueix */
  const [escaneja, setEscaneja] = useState<string | null>(null);

  /** Ve d’escanejar el QR d’un convidat; s’espera a saber quin brilli se li dona. */
  const [convidat, setConvidat] = useState<Posat | null>(null);

  useEffect(() => {
    const atura = taulell.engega();
    const mira = () => {
      const nou = posatDeLEnllac(location.hash);
      if (!nou) return;
      setConvidat(nou);
      setEina("treu");
      history.replaceState(null, "", location.pathname);
    };
    mira();
    window.addEventListener("hashchange", mira);
    return () => {
      atura();
      window.removeEventListener("hashchange", mira);
    };
  }, [taulell]);

  const pinta = (l: Lamina, caselles: number[]) => {
    if (convidat && eina === "treu") {
      if (taulell.dona(convidat, l.id, caselles[0]!)) setConvidat(null);
      return;
    }
    taulell.posa(
      l.id,
      caselles.map((i) => {
        if (eina === "treu") return [i, BUIT];
        return [i, eina === "torna" ? l.inicial[i]! : LLETRA[eina]];
      }),
    );
  };

  function escanejada(columnes: number, text: string) {
    taulell.afegeix(columnes, text, escaneja);
    setEscaneja(null);
    setEina("treu");
  }

  function entra(dades: FormData) {
    const clau = dades.get("clau");
    if (typeof clau === "string" && clau.trim()) void taulell.obre(clau.trim());
  }

  if (!lamines)
    return (
      <form action={entra} className={s.entrada}>
        <h1>
          <Brillat text="El taulell dels brillis" colors={["fucsia", "turquesa", "verd"]} />
        </h1>
        <p>
          Aquí hi ha la teva làmina. Treu cada brilli que donis, i la web només repartirà el que
          quedi.
        </p>
        <label>
          Clau de GitHub
          <input name="clau" type="password" autoComplete="off" spellCheck={false} />
        </label>
        <button className="boto">Obre el taulell</button>
        {avis && <p role="status">{avis}</p>}
        <p>
          <a href={CREA_CLAU} target="_blank" rel="noreferrer">
            Crea la clau a GitHub
          </a>
          . Només pot tocar gists, caduca en dos dies i no surt d’aquest mòbil.
        </p>
      </form>
    );

  if (escaneja)
    return (
      <Escaner nova={escaneja === "nova"} accepta={escanejada} tanca={() => setEscaneja(null)} />
    );

  const estoc = compta(lamines);

  return (
    <>
      <h1>
        <Brillat text={`En queden ${total(estoc)}`} colors={["fucsia"]} />
      </h1>
      <p className={s.avis} role="status">
        {avis || AJUDA(eina)}
      </p>

      {convidat && (
        <div className={s.convidat} style={accent(convidat.color)}>
          <Gemma color={convidat.color} />
          <div>
            <h2>{convidat.nom}</h2>
            <p>Li ha tocat {descriu(convidat)}. Toca a la làmina el brilli que li dones.</p>
            <button
              className="enllac"
              onClick={() => {
                taulell.apunta(convidat);
                setConvidat(null);
              }}
            >
              Ja l’he tret, només apunta’l
            </button>
            <button className="enllac" onClick={() => setConvidat(null)}>
              Ara no
            </button>
          </div>
        </div>
      )}

      {lamines.map((l) => (
        <section key={l.id}>
          <Full text={l.ara} columnes={l.columnes} pinta={(caselles) => pinta(l, caselles)} />
          <div className={s.tot}>
            <button
              className="enllac"
              onClick={() =>
                taulell.posa(
                  l.id,
                  [...l.ara].map((_, i) => [i, BUIT]),
                )
              }
            >
              Treu-los tots
            </button>
            <button
              className="enllac"
              onClick={() =>
                taulell.posa(
                  l.id,
                  [...l.inicial].map((lletra, i) => [i, lletra]),
                )
              }
            >
              Com al principi
            </button>
            <button className="enllac" onClick={() => setEscaneja(l.id)}>
              Torna-la a fotografiar
            </button>
            {lamines.length > 1 && (
              <button className="enllac" onClick={() => taulell.elimina(l.id)}>
                Elimina la làmina
              </button>
            )}
          </div>
        </section>
      ))}

      <div className={s.afegeix}>
        <button className="boto" onClick={() => setEscaneja("nova")}>
          Afegeix una làmina amb una foto
        </button>
        <a href={`https://gist.github.com/${id}`} target="_blank" rel="noreferrer">
          Obre el gist
        </a>
      </div>

      {posats.length > 0 && (
        <section className={s.posats}>
          <h2>Brillis posats: {posats.length}</h2>
          <ul>
            {posats.toReversed().map((p) => (
              <li key={p.id}>
                <Gemma color={p.color} />
                <span>
                  <b>{p.nom}</b> {descriu(p)}
                </span>
                <button
                  className="enllac"
                  onClick={() => taulell.oblida(p.id)}
                  aria-label={`Treu ${p.nom} de la llista`}
                >
                  Treu
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={s.eines}>
        <div className={s.modes}>
          <button aria-pressed={eina === "treu"} onClick={() => setEina("treu")}>
            Treu
          </button>
          <button aria-pressed={eina === "torna"} onClick={() => setEina("torna")}>
            Torna
          </button>
          <button onClick={taulell.desfes} disabled={!potDesfer}>
            Desfés
          </button>
        </div>
        <div className={s.paleta}>
          {COLORS.map((c) => (
            <button
              key={c}
              aria-pressed={eina === c}
              onClick={() => setEina(c)}
              aria-label={`Pinta brillis ${BRILLIS[c].nom}. En queden ${estoc[c]}`}
            >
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
  eina === "treu"
    ? "Toca el brilli que has donat. Per treure’n uns quants, passa-hi el dit de costat."
    : eina === "torna"
      ? "Toca un forat i hi torna el brilli que hi havia. També pots passar-hi el dit."
      : `Tot el que toquis serà ${BRILLIS[eina].nom}.`;
