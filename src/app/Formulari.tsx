"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { accent } from "@/components/tema";
import { Gemma } from "@/components/Gemma";
import { Signe } from "@/components/Signe";
import { Revelacio } from "@/components/Revelacio";
import { carta } from "@/lib/astres";
import type { Color } from "@/lib/brillis";
import { afegeix, useConvidats } from "@/lib/convidats";
import { llegeixLamines } from "@/lib/estoc";
import { LLISTA } from "@/lib/llista";
import { deElement } from "@/lib/horoscop";
import { compta, LAMINA_INICIAL, type Lamina } from "@/lib/lamina";
import {
  ANY,
  dataValida,
  MAX_PROPOSITS,
  polirProposit,
  triaColor,
  type Naixement,
} from "@/lib/oracle";
import s from "./Formulari.module.css";

const MESOS = [
  "de gener",
  "de febrer",
  "de març",
  "d’abril",
  "de maig",
  "de juny",
  "de juliol",
  "d’agost",
  "de setembre",
  "d’octubre",
  "de novembre",
  "de desembre",
];

const llegeixData = (dades: FormData): Naixement => ({
  dia: Number(dades.get("dia")),
  mes: Number(dades.get("mes")),
  any: Number(dades.get("any")),
});

/** L’estoc no pot fer esperar ningú: si triga, tirem sense. */
const laminesDePressa = () =>
  Promise.race([llegeixLamines(), new Promise<null>((r) => setTimeout(r, 3500, null))]);

export function Formulari() {
  const router = useRouter();
  const convidats = useConvidats();
  const [triats, setTriats] = useState<string[]>([]);
  const [propi, setPropi] = useState("");
  const [error, setError] = useState<{ camp: string; text: string } | null>(null);
  const [revela, setRevela] = useState<{ id: string; color: Color; lamines: Lamina[] } | null>(
    null,
  );
  const [naixement, setNaixement] = useState<Naixement | null>(null);
  const [cercant, setCercant] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const escrit = polirProposit(propi);
  const total = triats.length + (escrit ? 1 : 0);
  const ple = total >= MAX_PROPOSITS;

  const alterna = (p: string) =>
    setTriats((t) => (t.includes(p) ? t.filter((x) => x !== p) : ple ? t : [...t, p]));

  function falla(camp: string, text: string) {
    setError({ camp, text });
    form.current?.querySelector<HTMLElement>(`[name="${camp}"]`)?.focus();
  }

  function canvia(e: FormEvent<HTMLFormElement>) {
    setError(null);
    const n = llegeixData(new FormData(e.currentTarget));
    setNaixement(dataValida(n.dia, n.mes, n.any) ? n : null);
  }

  async function envia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cercant) return;
    const dades = new FormData(e.currentTarget);
    const nom = (dades.get("nom") as string).trim();
    const n = llegeixData(dades);

    if (!nom) return falla("nom", "Escriu el teu nom.");
    if (!dataValida(n.dia, n.mes, n.any))
      return falla(
        "dia",
        "Aquesta data no existeix. Repassa el dia, el mes i l’any (amb quatre xifres).",
      );
    if (total === 0) return falla("proposit", "Tria un propòsit de la llista o escriu-ne un.");

    setError(null);
    setCercant(true);
    const lamines = await laminesDePressa();
    const color = triaColor(n, lamines === null ? null : compta(lamines));
    setCercant(false);
    if (!color)
      return setError({
        camp: "envia",
        text: "S’han acabat els brillis: no en queda cap de cap color.",
      });

    const convidat = afegeix({
      nom,
      ...n,
      proposits: escrit ? [...triats, escrit] : triats,
      color,
    });
    const desti = `/brilli?id=${convidat.id}`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(desti);
    router.prefetch(desti);
    setRevela({ id: convidat.id, color, lamines: lamines ?? [LAMINA_INICIAL] });
  }

  const avis = (...camps: string[]) =>
    error && camps.includes(error.camp) ? (
      <p className={s.error} role="alert">
        {error.text}
      </p>
    ) : null;

  return (
    <form
      ref={form}
      className={s.form}
      onSubmit={(e) => void envia(e)}
      onChange={canvia}
      noValidate
    >
      <div className={s.frase}>
        <p>
          <label>
            Em dic{" "}
            <input
              className={s.nom}
              name="nom"
              autoComplete="off"
              autoCapitalize="words"
              maxLength={24}
              placeholder="el teu nom"
            />
          </label>
        </p>
        {avis("nom")}
        <p>
          Vaig néixer el{" "}
          <span className={s.data}>
            <input
              className={s.dia}
              name="dia"
              inputMode="numeric"
              maxLength={2}
              placeholder="dia"
              aria-label="Dia"
              autoComplete="off"
            />{" "}
            <select className={s.mes} name="mes" aria-label="Mes" defaultValue="">
              <option value="" disabled>
                de mes
              </option>
              {MESOS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </select>{" "}
            <input
              className={s.any}
              name="any"
              inputMode="numeric"
              maxLength={4}
              placeholder="any"
              aria-label="Any"
              autoComplete="off"
            />
          </span>
        </p>
        {avis("dia")}
        <Lectura naixement={naixement} />
      </div>

      <fieldset className={s.proposits}>
        <legend>El {ANY} vull…</legend>
        <p className={s.ajuda}>Tria’n un o dos. El primer decideix a quin lloc de la cara va.</p>
        <ul>
          {LLISTA.map(([proposit, color]) => {
            const posat = triats.includes(proposit);
            return (
              <li key={proposit}>
                <label
                  className={s.opcio}
                  style={accent(color)}
                  data-apagat={(!posat && ple) || undefined}
                >
                  <input
                    type="checkbox"
                    checked={posat}
                    disabled={!posat && ple}
                    onChange={() => alterna(proposit)}
                  />
                  <span className={s.forat}>{posat && <Gemma color={color} />}</span>
                  {proposit}
                </label>
              </li>
            );
          })}
        </ul>
        <label className={s.propi}>
          <span>O amb les teves paraules</span>
          <input
            name="proposit"
            value={propi}
            onChange={(e) => setPropi(e.target.value)}
            disabled={triats.length >= MAX_PROPOSITS}
            maxLength={60}
            autoComplete="off"
            placeholder={
              triats.length >= MAX_PROPOSITS ? "Ja en tens dos" : "aprendre a fer allioli"
            }
          />
        </label>
        {avis("proposit")}
      </fieldset>

      {avis("envia")}
      <button className={`boto ${s.envia}`}>
        <Gemma color="fucsia" />
        {cercant ? "Mirant què queda…" : "Troba’m el brilli"}
      </button>

      {!!convidats?.length && (
        <Link className={s.lamina} href="/lamina">
          {convidats.length === 1
            ? "Mira l’únic brilli posat"
            : `Mira els ${convidats.length} brillis posats`}
        </Link>
      )}

      {revela && (
        <Revelacio
          color={revela.color}
          lamines={revela.lamines}
          alFinal={() => router.push(`/brilli?id=${revela.id}`)}
        />
      )}
    </form>
  );
}

function Lectura({ naixement: n }: { naixement: Naixement | null }) {
  if (!n) return <output className={s.lectura} />;
  const c = carta(n.dia, n.mes, n.any, ANY);
  return (
    <output className={s.lectura} key={`${c.animal}${c.element}`}>
      <Signe className={s.signe} de={c.animal} />
      <span>
        Ets {c.animal} {deElement(c.element)}. En anys xinesos, el {ANY} en fas {c.edat}.
      </span>
    </output>
  );
}
