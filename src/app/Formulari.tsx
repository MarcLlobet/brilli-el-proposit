"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Gemma } from "@/components/Gemma";
import { Revelacio } from "@/components/Revelacio";
import type { Color } from "@/lib/brillis";
import { afegeix, useConvidats } from "@/lib/convidats";
import { ANY, consulta, dataValida, MAX_PROPOSITS, polirProposit } from "@/lib/oracle";
import { TEMES } from "@/lib/temes";
import s from "./Formulari.module.css";

const MESOS = [
  "de gener", "de febrer", "de març", "d’abril", "de maig", "de juny",
  "de juliol", "d’agost", "de setembre", "d’octubre", "de novembre", "de desembre",
];
const COLORS_LLISTA: Color[] = ["llima", "turquesa", "daurat", "verd", "plata", "rosa"];

export function Formulari() {
  const router = useRouter();
  const convidats = useConvidats();
  const [triats, setTriats] = useState<string[]>([]);
  const [propi, setPropi] = useState("");
  const [error, setError] = useState<{ camp: string; text: string } | null>(null);
  const [revela, setRevela] = useState<{ id: string; color: Color } | null>(null);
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

  function envia(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dades = new FormData(e.currentTarget);
    const nom = String(dades.get("nom")).trim();
    const [dia, mes, any] = ["dia", "mes", "any"].map((c) => Number(dades.get(c))) as [number, number, number];

    if (!nom) return falla("nom", "Escriu el teu nom.");
    if (!dataValida(dia, mes, any)) return falla("dia", "Aquesta data no existeix. Repassa el dia, el mes i l’any (amb quatre xifres).");
    if (total === 0) return falla("proposit", "Tria un propòsit de la llista o escriu-ne un.");

    setError(null);
    const convidat = afegeix({ nom, dia, mes, any, proposits: escrit ? [...triats, escrit] : triats });
    const desti = `/brilli?id=${convidat.id}`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return router.push(desti);
    router.prefetch(desti);
    setRevela({ id: convidat.id, color: consulta(convidat).color });
  }

  const avis = (...camps: string[]) =>
    error && camps.includes(error.camp) ? <p className={s.error} role="alert">{error.text}</p> : null;

  return (
    <form ref={form} className={s.form} onSubmit={envia} onChange={() => setError(null)} noValidate>
      <div className={s.frase}>
        <p>
          <label>
            Em dic{" "}
            <input className={s.nom} name="nom" autoComplete="off" autoCapitalize="words" maxLength={24} placeholder="el teu nom" />
          </label>
        </p>
        {avis("nom")}
        <p>
          Vaig néixer el{" "}
          <span className={s.data}>
            <input className={s.dia} name="dia" inputMode="numeric" maxLength={2} placeholder="dia" aria-label="Dia" autoComplete="off" />{" "}
            <select className={s.mes} name="mes" aria-label="Mes" defaultValue="">
              <option value="" disabled>de mes</option>
              {MESOS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </select>{" "}
            <input className={s.any} name="any" inputMode="numeric" maxLength={4} placeholder="any" aria-label="Any" autoComplete="off" />
          </span>
        </p>
        {avis("dia")}
      </div>

      <fieldset className={s.proposits}>
        <legend>El {ANY} vull…</legend>
        <p className={s.ajuda}>Tria’n un o dos. El primer decideix el lloc; el segon, el color.</p>
        <ul>
          {TEMES.map(({ proposit }, i) => {
            const posat = triats.includes(proposit);
            return (
              <li key={proposit}>
                <label className={s.opcio} data-apagat={!posat && ple || undefined}>
                  <input type="checkbox" checked={posat} disabled={!posat && ple} onChange={() => alterna(proposit)} />
                  <span className={s.forat}>
                    {posat && <Gemma color={COLORS_LLISTA[i % COLORS_LLISTA.length]!} />}
                  </span>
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
            placeholder={triats.length >= MAX_PROPOSITS ? "Ja en tens dos" : "aprendre a fer allioli"}
          />
        </label>
        {avis("proposit")}
      </fieldset>

      <button className={`boto ${s.envia}`}>Troba’m el brilli</button>

      {!!convidats?.length && (
        <Link className={s.lamina} href="/lamina">
          {convidats.length === 1 ? "Mira l’únic brilli posat" : `Mira els ${convidats.length} brillis posats`}
        </Link>
      )}

      {revela && <Revelacio color={revela.color} alFinal={() => router.push(`/brilli?id=${revela.id}`)} />}
    </form>
  );
}
