"use client";

import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from "react";
import { Brillat } from "@/components/Brillat";
import { Gemma } from "@/components/Gemma";
import { BRILLIS } from "@/lib/brillis";
import {
  llegeix,
  mouVora,
  projecta,
  trobaGraella,
  type Graella,
  type Imatge,
  type Punt,
  type Vora,
} from "@/lib/detecta";
import { colorDe, COLORS, comptaText, total } from "@/lib/lamina";
import s from "./taulell.module.css";

const COSTAT_MAXIM = 1600;
const VORES: [Vora, string][] = [
  ["dalt", "Dalt"],
  ["baix", "Baix"],
  ["esquerra", "Esquerra"],
  ["dreta", "Dreta"],
];

interface Foto {
  url: string;
  imatge: Imatge;
}

/** La foto es llegeix al mòbil i no s’envia enlloc. */
async function obreFoto(fitxer: File): Promise<Foto> {
  const url = URL.createObjectURL(fitxer);
  const img = new Image();
  img.src = url;
  await img.decode();
  const k = Math.min(1, COSTAT_MAXIM / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * k);
  canvas.height = Math.round(img.naturalHeight * k);
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, canvas.width, canvas.height);
  return { url, imatge: g.getImageData(0, 0, canvas.width, canvas.height) };
}

const perDefecte = ({ width: w, height: h }: Imatge): Graella => ({
  puntes: [
    [w * 0.2, h * 0.2],
    [w * 0.8, h * 0.2],
    [w * 0.8, h * 0.8],
    [w * 0.2, h * 0.8],
  ],
  columnes: 16,
  files: 35,
});

export function Escaner({
  nova,
  accepta,
  tanca,
}: {
  nova: boolean;
  accepta: (columnes: number, text: string) => void;
  tanca: () => void;
}) {
  const [foto, setFoto] = useState<Foto | null>(null);
  const [graella, setGraella] = useState<Graella | null>(null);
  const [text, setText] = useState("");
  const [avis, setAvis] = useState("");
  const svg = useRef<SVGSVGElement>(null);
  const agafada = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (foto) URL.revokeObjectURL(foto.url);
    },
    [foto],
  );

  function mira(imatge: Imatge, g: Graella) {
    setGraella(g);
    setText(llegeix(imatge, g));
  }

  async function tria(e: ChangeEvent<HTMLInputElement>) {
    const fitxer = e.target.files?.[0];
    e.target.value = "";
    if (!fitxer) return;
    setAvis("Buscant brillis…");
    try {
      const nou = await obreFoto(fitxer);
      const trobada = trobaGraella(nou.imatge);
      setFoto(nou);
      mira(nou.imatge, trobada ?? perDefecte(nou.imatge));
      setAvis(
        trobada
          ? "Comprova que cada brilli té el seu cercle. Si falta una fila o una columna, afegeix-la."
          : "No he trobat la làmina tota sola. Arrossega els quatre punts fins als brillis de les puntes i ajusta les files.",
      );
    } catch {
      setAvis("No he pogut obrir aquesta foto. Prova-ho amb una altra.");
    }
  }

  function aLaFoto(e: PointerEvent): Punt {
    const r = svg.current!.getBoundingClientRect();
    const { width, height } = foto!.imatge;
    const dins = (n: number, max: number) => Math.min(Math.max(n, 0), max);
    return [
      dins(((e.clientX - r.left) / r.width) * width, width),
      dins(((e.clientY - r.top) / r.height) * height, height),
    ];
  }

  const triaFoto = (etiqueta: string) => (
    <label className={`boto ${s.tria}`}>
      {etiqueta}
      <input className="nomes-lector" type="file" accept="image/*" onChange={(e) => void tria(e)} />
    </label>
  );

  if (!foto || !graella)
    return (
      <div className={s.entrada}>
        <h1>
          <Brillat
            text={nova ? "Una làmina més" : "Una foto nova de la làmina"}
            colors={["fucsia", "turquesa", "verd"]}
          />
        </h1>
        <p>
          Fes-la de front, amb la làmina ben plana i sencera, i sense reflexos. Si pots, treu-la del
          plàstic i no facis servir el flaix.
        </p>
        {triaFoto("Fes o tria una foto")}
        {avis && <p role="status">{avis}</p>}
        <button className="enllac" onClick={tanca}>
          Torna al taulell
        </button>
      </div>
    );

  const { width, height } = foto.imatge;
  const p = projecta(graella);
  const [a, b, c] = [p(0, 0), p(1, 0), p(0, 1)];
  const pas = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - a[0], c[1] - a[1]));
  const radi = pas * 0.42;
  const estoc = comptaText(text);
  const mou = (vora: Vora, quant: 1 | -1) => mira(foto.imatge, mouVora(graella, vora, quant));

  return (
    <>
      <h1>
        <Brillat text={`N’hi veig ${total(estoc)}`} colors={["fucsia"]} />
      </h1>
      <p className={s.avis} role="status">
        {avis}
      </p>

      <div className={s.foto}>
        <img src={foto.url} alt="La foto de la làmina" />
        <svg
          ref={svg}
          viewBox={`0 0 ${width} ${height}`}
          onPointerMove={(e) => {
            const k = agafada.current;
            if (k === null) return;
            const puntes = [...graella.puntes] as Graella["puntes"];
            puntes[k] = aLaFoto(e);
            setGraella({ ...graella, puntes });
          }}
          onPointerUp={() => {
            if (agafada.current === null) return;
            agafada.current = null;
            mira(foto.imatge, graella);
          }}
        >
          {[...text].map((lletra, i) => {
            const [x, y] = p(i % graella.columnes, Math.floor(i / graella.columnes));
            const color = colorDe(lletra);
            return color ? (
              <g key={i}>
                <circle cx={x} cy={y} r={radi} fill="none" stroke="#fff" strokeWidth={pas * 0.2} />
                <circle
                  cx={x}
                  cy={y}
                  r={radi}
                  fill="none"
                  stroke={BRILLIS[color].gemma}
                  strokeWidth={pas * 0.13}
                />
              </g>
            ) : (
              <path
                key={i}
                d={`M${x - radi * 0.5} ${y - radi * 0.5}l${radi} ${radi}m0 ${-radi}l${-radi} ${radi}`}
                stroke="#1b2430"
                strokeWidth={radi * 0.2}
              />
            );
          })}
          {graella.puntes.map(([x, y], k) => (
            <g
              key={k}
              className={s.punta}
              onPointerDown={(e) => {
                agafada.current = k;
                svg.current!.setPointerCapture(e.pointerId);
              }}
            >
              <circle cx={x} cy={y} r={width * 0.06} fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={width * 0.028}
                fill="none"
                stroke="#fff"
                strokeWidth={width * 0.012}
              />
              <circle
                cx={x}
                cy={y}
                r={width * 0.028}
                fill="none"
                stroke="#1b2430"
                strokeWidth={width * 0.006}
              />
            </g>
          ))}
        </svg>
      </div>

      <div className={s.vores}>
        <p>
          {graella.columnes} columnes i {graella.files} files
        </p>
        {VORES.map(([vora, nom]) => (
          <div key={vora}>
            <button
              onClick={() => mou(vora, -1)}
              aria-label={`Treu una línia per ${nom.toLowerCase()}`}
            >
              −
            </button>
            <span>{nom}</span>
            <button
              onClick={() => mou(vora, 1)}
              aria-label={`Afegeix una línia per ${nom.toLowerCase()}`}
            >
              +
            </button>
          </div>
        ))}
      </div>

      <ul className={s.recompte}>
        {COLORS.filter((c) => estoc[c]).map((c) => (
          <li key={c}>
            <Gemma color={c} />
            {estoc[c]} <span className="nomes-lector">{BRILLIS[c].nom}</span>
          </li>
        ))}
      </ul>
      <p>Els colors que no quadrin els podràs canviar al taulell.</p>

      <div className={s.accepta}>
        <button
          className="boto"
          onClick={() => accepta(graella.columnes, text)}
          disabled={!total(estoc)}
        >
          {nova ? "Afegeix-la al taulell" : "Posa-la al taulell"}
        </button>
        <label className="enllac">
          Prova amb una altra foto
          <input
            className="nomes-lector"
            type="file"
            accept="image/*"
            onChange={(e) => void tria(e)}
          />
        </label>
        <button className="enllac" onClick={tanca}>
          Torna al taulell
        </button>
      </div>
    </>
  );
}
