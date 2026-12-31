"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Brillat } from "@/components/Brillat";
import { Signe } from "@/components/Signe";
import { Cara } from "@/components/Cara";
import { accent } from "@/components/tema";
import { BRILLIS, type Color } from "@/lib/brillis";
import { canvia, useConvidats } from "@/lib/convidats";
import { AMB_LA_CABRA, deElement, edatALaCara } from "@/lib/horoscop";
import { compta } from "@/lib/lamina";
import type { Nit } from "@/lib/posats";
import { useNit } from "@/lib/useNit";
import { ANY, consulta, triaColor, type Convidat } from "@/lib/oracle";
import { Apunta } from "./Apunta";
import s from "./Resultat.module.css";

export function Resultat() {
  const id = useSearchParams().get("id");
  const convidats = useConvidats();
  const nit = useNit();
  if (!convidats) return <main style={accent("plata")} />;

  const convidat = convidats.find((c) => c.id === id);
  if (!convidat)
    return (
      <main className={s.perdut} style={accent("plata")}>
        <h1>
          <Brillat
            text="Aquest brilli no és en aquest mòbil"
            colors={["fucsia", "turquesa", "verd"]}
          />
        </h1>
        <p>Cada brilli es desa només al dispositiu on s’ha demanat.</p>
        <Link className="boto" href="/">
          Demana’n un
        </Link>
      </main>
    );

  const v = consulta(convidat);
  const { nom } = BRILLIS[v.color];
  const { animal, element, edat } = v.carta;

  return (
    <main key={v.color} className={s.resultat} style={accent(v.color)}>
      <div className={s.cara}>
        <Cara veredicte={v} />
      </div>
      <article className={s.text}>
        <h1 className={s.titol}>
          <Brillat text={`${convidat.nom}, un brilli ${nom} ${v.frase}`} colors={[v.color]} />
        </h1>
        <p className={s.mirall}>
          Posa-te’l davant del mirall, al mateix costat on el veus al dibuix.
        </p>
        <UnAltre convidat={convidat} color={v.color} nit={nit} />
        <Apunta convidat={convidat} veredicte={v} nit={nit} />

        <section>
          <h2>Per què aquí</h2>
          <p>
            Vols <mark>{v.perLloc.proposit}</mark>. {v.perLloc.palau}. {v.perLloc.rao}
          </p>
          {v.perCostat && <p>{v.perCostat}</p>}
        </section>
        <section>
          <h2>
            Per què <mark>{nom}</mark>
          </h2>
          {v.perColor.raons.map((rao) => (
            <p key={rao}>{rao}</p>
          ))}
          {v.perColor.proposit !== v.perLloc.proposit && (
            <p>
              Això va per l’altre propòsit: <mark>{v.perColor.proposit}</mark>.
            </p>
          )}
        </section>
        <section>
          <h2 className={s.animal}>
            <Signe de={animal} className={s.signe} />
            <span>
              Ets {animal} {deElement(element)}
            </span>
          </h2>
          <p>{AMB_LA_CABRA[animal]}</p>
          <p>
            En anys xinesos, el {ANY} en fas <mark>{edat}</mark>, i als {edat} la sort es busca en
            un lloc concret: {edatALaCara(edat)}.
          </p>
        </section>
        <section>
          <h2>Perquè es compleixi</h2>
          <p>
            Abans de l’última campanada, toca’t el brilli i digues en veu alta: «El {ANY} vull{" "}
            {convidat.proposits.join(" i ")}.»
          </p>
        </section>

        <div className={s.accions}>
          <Link className="boto" href="/">
            Ara un altre convidat
          </Link>
          <Link href="/lamina">Mira els brillis de tothom</Link>
        </div>
      </article>
    </main>
  );
}

/**
 * Només surt si el taulell diu que el color s’ha acabat. No es canvia sol:
 * potser l’últim que quedava és el que ja porta a la cara.
 */
function UnAltre({ convidat, color, nit }: { convidat: Convidat; color: Color; nit: Nit | null }) {
  if (!nit || nit.posats.some((p) => p.id === convidat.id)) return null;
  const estoc = compta(nit.lamines);
  if (estoc[color] > 0) return null;
  const nou = triaColor(convidat, estoc);
  if (!nou)
    return <p className={s.acabat}>Ja no en queda cap, ni d’aquest color ni de cap altre.</p>;

  function canviaColor(a: Color) {
    canvia(convidat.id, { color: a });
    scrollTo(0, 0);
  }
  return (
    <p className={s.acabat}>
      Aquest color s’ha acabat. Si encara no el portes,{" "}
      <button className="enllac" onClick={() => canviaColor(nou)}>
        demana’n un {BRILLIS[nou].nom}
      </button>
      .
    </p>
  );
}
