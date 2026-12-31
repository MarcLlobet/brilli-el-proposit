"use client";

import Link from "next/link";
import { Brillat } from "@/components/Brillat";
import { Gemma } from "@/components/Gemma";
import { accent } from "@/components/tema";
import { BRILLIS } from "@/lib/brillis";
import { treu, useConvidats } from "@/lib/convidats";
import { consulta } from "@/lib/oracle";
import { descriu } from "@/lib/posats";
import { useNit } from "@/lib/useNit";
import s from "./lamina.module.css";

/** Els de tothom surten del gist; a sota, els que s’han demanat aquí i encara no hi són. */
export default function Lamina() {
  const nit = useNit();
  const convidats = useConvidats() ?? [];
  const posats = nit?.posats ?? [];
  const pendents = convidats.filter((c) => !posats.some((p) => p.id === c.id));

  return (
    <main className={s.lamina} style={accent("plata")}>
      <h1>
        <Brillat text="Els brillis de la nit" colors={["fucsia", "turquesa", "lila", "verd"]} />
      </h1>
      {posats.length === 0 && (
        <p className={s.buit}>
          Encara no hi ha ningú. Quan en Marc et doni el brilli, sortiràs aquí.
        </p>
      )}
      <ul aria-label="Brillis de tothom">
        {posats.toReversed().map((p) => (
          <li key={p.id}>
            <Gemma color={p.color} />
            <span style={accent(p.color)}>
              <b>{p.nom}</b>
              {descriu(p)}
              {p.proposit && (
                <>
                  . El 2027 vol <mark>{p.proposit}</mark>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>

      {pendents.length > 0 && (
        <>
          <h2>Per anar a buscar</h2>
          <p className={s.buit}>
            Demanats en aquest mòbil. Obre’ls i ensenya el codi a en Marc perquè els apunti.
          </p>
          <ul aria-label="Brillis per anar a buscar">
            {pendents.map((c) => {
              const v = consulta(c);
              return (
                <li key={c.id}>
                  <Link href={`/brilli?id=${c.id}`}>
                    <Gemma color={v.color} />
                    <span>
                      <b>{c.nom}</b>
                      {BRILLIS[v.color].nom}, {v.frase}
                    </span>
                  </Link>
                  <button
                    className="enllac"
                    onClick={() => treu(c.id)}
                    aria-label={`Treu ${c.nom} de la llista`}
                  >
                    Treu
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <Link className="boto" href="/">
        Demana un brilli
      </Link>
    </main>
  );
}
