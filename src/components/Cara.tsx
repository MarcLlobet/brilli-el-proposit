import { ANIMALS, type Animal } from "@/lib/astres";
import { HANZI } from "@/lib/hanzi";
import type { Veredicte } from "@/lib/oracle";
import { Gemma } from "./Gemma";
import s from "./Cara.module.css";

const Meitat = () => (
  <>
    {/* Cella, ull, parpella i pestanyes: gruix i prim, com la lletra dels titulars */}
    <path d="M74 206 C92 176 134 172 172 194 C174 200 172 206 168 208 C136 194 102 192 74 206Z" />
    <path d="M84 250 C104 220 146 220 166 254 C146 236 108 234 84 250Z" />
    <path d="M84 250 C80 246 76 240 74 234 C82 240 90 243 96 243Z" />
    <path
      className={s.iris}
      d="M108 238 C114 233 137 233 143 239 C145 254 136 263 126 263 C115 263 106 253 108 238Z"
    />
    <circle cx="126" cy="247" r="7.5" />
    <circle className={s.llum} cx="131" cy="242" r="3" />
    <path d="M94 254 C110 271 142 272 160 257 C142 266 112 266 94 254Z" />
  </>
);

const RADI = 236;

/** La roda dels dotze animals, girada perquè el de la persona quedi a dalt, com un nimbe. */
function Nimbe({ animal }: { animal: Animal }) {
  const primer = ANIMALS.indexOf(animal);
  return (
    <g className={s.nimbe} transform="translate(200 212)">
      <circle r={RADI - 34} />
      <circle r={RADI + 34} />
      {ANIMALS.map((_, i) => {
        const a = ANIMALS[(primer + i) % 12]!;
        return (
          <g key={a} transform={`rotate(${i * 30}) translate(0 ${-RADI})`}>
            {i === 0 && <circle className={s.disc} r="33" />}
            <path
              className={i === 0 ? s.meu : s.altre}
              transform={
                i === 0 ? "translate(-24 -24) scale(.48)" : "translate(-19 -19) scale(.38)"
              }
              d={HANZI[a]}
            />
          </g>
        );
      })}
    </g>
  );
}

export function Cara({ veredicte: v }: { veredicte: Veredicte }) {
  return (
    <svg
      className={s.cara}
      viewBox="-74 -62 548 582"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={`Dibuix d’una cara amb el brilli ${v.frase}, dins la roda dels animals xinesos`}
    >
      <Nimbe animal={v.carta.animal} />
      <g className={s.tinta}>
        {/* Cabells */}
        <path d="M200 4 C84 4 20 84 22 206 C23 262 34 300 52 322 L348 322 C366 300 377 262 378 206 C380 84 316 4 200 4Z" />
      </g>
      <g className={s.pell}>
        <path d="M40 232 C22 222 16 246 24 272 C30 294 42 306 54 298Z" />
        <path d="M360 232 C378 222 384 246 376 272 C370 294 358 306 346 298Z" />
        <path d="M148 420 L148 520 L252 520 L252 420Z" />
        <path d="M44 214 C44 130 104 98 190 58 C214 104 300 118 356 214 C360 300 338 384 288 438 C254 474 232 484 200 484 C168 484 146 474 112 438 C62 384 40 300 44 214Z" />
      </g>
      <path
        className={s.ombra}
        d="M148 463 C166 479 180 484 200 484 C220 484 234 479 252 463 L252 482 C236 500 220 505 200 505 C180 505 164 500 148 482Z"
      />
      <g className={s.tinta}>
        <Meitat />
        <g transform="translate(400) scale(-1 1)">
          <Meitat />
        </g>
        {/* Nas */}
        <path d="M184 226 C190 262 184 292 172 318 C168 332 178 340 188 336 C180 334 177 328 180 320 C194 294 196 262 184 226Z" />
        <path d="M186 337 C194 344 206 344 214 337 C208 350 192 350 186 337Z" />
        <path d="M212 336 C224 340 232 330 227 318 C228 328 222 334 212 336Z" />
      </g>
      <g className={s.llavis}>
        <path d="M142 398 C162 384 180 374 190 375 C195 376 198 379 200 381 C202 379 205 376 210 375 C220 374 238 384 258 398 C236 399 218 402 200 402 C182 402 164 399 142 398Z" />
        <path d="M150 402 C166 405 182 407 200 407 C218 407 234 405 250 402 C238 424 220 432 200 432 C180 432 162 424 150 402Z" />
      </g>
      <g transform={`translate(${v.x} ${v.y})`}>
        <g className={s.brilli}>
          <path
            className={s.guspira}
            d="M0-46 L2.2-2.2 L46 0 L2.2 2.2 L0 46 L-2.2 2.2 L-46 0 L-2.2-2.2Z"
          />
          <svg x="-16" y="-16" width="32" height="32" overflow="visible">
            <Gemma color={v.color} />
          </svg>
        </g>
      </g>
    </svg>
  );
}
