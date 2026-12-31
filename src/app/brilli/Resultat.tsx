"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Brillat } from "@/components/Brillat";
import { Cara } from "@/components/Cara";
import { cartell } from "@/components/tema";
import { BRILLIS } from "@/lib/brillis";
import { useConvidats } from "@/lib/convidats";
import { ANY, consulta } from "@/lib/oracle";
import s from "./Resultat.module.css";

export function Resultat() {
  const id = useSearchParams().get("id");
  const convidats = useConvidats();
  if (!convidats) return <main style={cartell("plata")} />;

  const convidat = convidats.find((c) => c.id === id);
  if (!convidat)
    return (
      <main className={s.perdut} style={cartell("plata")}>
        <h1><Brillat text="Aquest brilli no és en aquest mòbil" colors={["fucsia", "turquesa", "verd"]} /></h1>
        <p>Cada brilli es desa només al dispositiu on s’ha demanat.</p>
        <Link className="boto" href="/">Demana’n un</Link>
      </main>
    );

  const v = consulta(convidat);
  const { nom, punt } = BRILLIS[v.color];

  return (
    <main className={s.resultat} style={cartell(v.color)}>
      <div className={s.cara}>
        <Cara veredicte={v} />
      </div>
      <article className={s.text}>
        <h1 className={s.titol}>
          <Brillat text={`${convidat.nom}, un brilli ${nom} ${v.frase}`} colors={[punt]} />
        </h1>
        <p className={s.mirall}>El dibuix és com un mirall: posa-te’l al mateix costat on el veus.</p>

        <section>
          <h2>Per què aquí</h2>
          <p>Vols <strong>{v.perLloc.proposit}</strong>. {v.perLloc.rao}</p>
          {v.perCostat && <p>{v.perCostat}</p>}
        </section>
        <section>
          <h2>Per què {nom}</h2>
          <p>
            {v.perColor.proposit !== v.perLloc.proposit && <>També vols <strong>{v.perColor.proposit}</strong>. </>}
            {v.perColor.rao}
          </p>
        </section>
        <section>
          <h2>El teu número del {ANY} és el {v.numero.valor}</h2>
          <p>Surt de sumar el dia i el mes que vas néixer amb l’any que comença. {v.numero.text}</p>
        </section>
        <section>
          <h2>Perquè es compleixi</h2>
          <p>
            Enganxa’t el brilli i digues en veu alta, davant d’algú: «El {ANY} vull {convidat.proposits.join(" i ")}.»
          </p>
        </section>

        <div className={s.accions}>
          <Link className="boto" href="/">Ara un altre convidat</Link>
          <Link href="/lamina">Mira tots els brillis posats</Link>
        </div>
      </article>
    </main>
  );
}
