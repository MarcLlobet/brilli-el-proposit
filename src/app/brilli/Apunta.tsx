"use client";

import Link from "next/link";
import { useState } from "react";
import { encode } from "uqr";
import type { Convidat, Veredicte } from "@/lib/oracle";
import { descriu, enllacPosat, type Nit, type Posat } from "@/lib/posats";
import { CLAU } from "@/lib/taulell";
import s from "./Resultat.module.css";

/** El convidat no pot escriure al gist: ensenya aquest QR, i qui dona el brilli l’apunta. */
export function Apunta({
  convidat,
  veredicte: v,
  nit,
}: {
  convidat: Convidat;
  veredicte: Veredicte;
  nit: Nit | null;
}) {
  const [ambProposit, setAmbProposit] = useState(false);
  const apuntat = nit?.posats.find((p) => p.id === convidat.id);
  if (apuntat)
    return (
      <p className={s.apuntat}>
        Ja ets a la llista de la nit: {descriu(apuntat)}.{" "}
        <Link href="/lamina">Mira els de tothom</Link>
      </p>
    );

  const posat: Posat = {
    id: convidat.id,
    nom: convidat.nom,
    color: v.color,
    lloc: v.lloc,
    costat: v.costat,
    ...(ambProposit && { proposit: convidat.proposits.join(" i ") }),
  };
  const enllac = enllacPosat(posat, new URL("../taulell/", location.href).href);
  const { data, size } = encode(enllac, { border: 2 });

  return (
    <div className={s.apunta}>
      <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Codi QR per a en Marc">
        <path
          d={data
            .flatMap((fila, y) => fila.map((ple, x) => (ple ? `M${x} ${y}h1v1h-1z` : "")))
            .join("")}
        />
      </svg>
      <div>
        <h2>Ensenya-ho a en Marc</h2>
        <p>
          Et donarà el brilli i t’apuntarà a la llista de la nit, que és pública: hi surt el nom, el
          color i el lloc.
        </p>
        <label>
          <input
            type="checkbox"
            checked={ambProposit}
            onChange={(e) => setAmbProposit(e.target.checked)}
          />
          Que s’hi vegi també el meu propòsit
        </label>
        {localStorage.getItem(CLAU) && (
          <a href={enllac} className="boto">
            Soc en Marc: dona-li el brilli
          </a>
        )}
      </div>
    </div>
  );
}
