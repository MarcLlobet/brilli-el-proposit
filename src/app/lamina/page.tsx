"use client";

import Link from "next/link";
import { Brillat } from "@/components/Brillat";
import { Gemma } from "@/components/Gemma";
import { cartell } from "@/components/tema";
import { BRILLIS } from "@/lib/brillis";
import { treu, useConvidats } from "@/lib/convidats";
import { consulta } from "@/lib/oracle";
import s from "./lamina.module.css";

export default function Lamina() {
  const convidats = useConvidats();

  return (
    <main className={s.lamina} style={cartell("plata")}>
      <h1>
        <Brillat text="Els brillis de la nit" colors={["fucsia", "turquesa", "lila", "verd"]} />
      </h1>
      {convidats?.length === 0 && (
        <p className={s.buit}>Encara no se n’ha posat ningú cap. Comença tu.</p>
      )}
      <ul>
        {convidats?.map((c) => {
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
      <Link className="boto" href="/">
        Posa un altre brilli
      </Link>
      <p className={s.nota}>Aquesta llista només es desa en aquest dispositiu.</p>
    </main>
  );
}
