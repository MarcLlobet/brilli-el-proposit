import { ANIMALS, type Animal } from "@/lib/astres";
import { HANZI } from "@/lib/hanzi";
import type { Veredicte } from "@/lib/oracle";
import { Gemma } from "./Gemma";
import s from "./Cara.module.css";

/** Els trets d’un costat; l’altre n’és el reflex. */
const Meitat = () => (
  <>
    <path className={s.ple} d="M76 206 C98 183 138 180 171 197 C138 189 104 191 76 206Z" />
    <path className={s.fi} d="M88 238 C106 217 146 215 169 240" />
    <path className={s.fi} d="M95 257 C112 270 143 270 160 257" />
    <clipPath id="ull">
      <path d="M86 252 C104 228 146 226 166 255 C146 270 108 270 86 252Z" />
    </clipPath>
    <g clipPath="url(#ull)">
      <circle className={s.iris} cx="126" cy="248" r="13.5" />
      <circle className={s.ple} cx="126" cy="248" r="6" />
      <circle className={s.llum} cx="130.5" cy="243.5" r="2.4" />
    </g>
    <path className={s.gruix} d="M84 253 C104 227 146 225 166 255" />
    <path
      className={s.fi}
      d="M84 253 C78 251 73 247 69 241 M89 246 C83 243 79 239 76 233 M96 240 C91 236 88 231 86 226"
    />
    <path className={s.linia} d="M50 236 C34 224 26 246 32 270 C37 292 48 304 59 297" />
    <path className={s.fi} d="M45 250 C39 252 40 266 48 276" />
  </>
);

const RADI = 238;

/** La roda dels dotze animals, girada perquè el de la persona quedi a dalt, com un nimbe. */
function Nimbe({ animal }: { animal: Animal }) {
  const primer = ANIMALS.indexOf(animal);
  return (
    <g className={s.nimbe} transform="translate(200 212)">
      <circle r={RADI - 26} />
      <circle r={RADI + 26} />
      {ANIMALS.map((_, i) => {
        const a = ANIMALS[(primer + i) % 12]!;
        return (
          <g key={a} transform={`rotate(${i * 30}) translate(0 ${-RADI})`}>
            {i === 0 && <circle className={s.disc} r="26" />}
            <path
              className={i === 0 ? s.meu : s.altre}
              transform={
                i === 0 ? "translate(-17 -17) scale(.34)" : "translate(-12 -12) scale(.24)"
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
      {/* Cabells i cara */}
      <path
        className={s.cabells}
        d="M58 226 C26 128 82 28 186 24 C304 18 376 112 342 226 L342 320 L58 320Z"
      />
      <path
        className={s.pell}
        d="M156 452 C160 486 154 506 128 520 L272 520 C246 506 240 486 244 452Z"
      />
      <path
        className={s.linia}
        d="M157 456 C160 486 154 506 128 520 M243 456 C240 486 246 506 272 520"
      />
      <path
        className={s.pell}
        d="M52 200 C64 128 118 92 176 52 C226 96 316 112 348 200 C352 268 340 336 292 402 C260 448 230 476 200 476 C170 476 140 448 108 402 C60 336 48 268 52 200Z"
      />
      <path
        className={s.linia}
        d="M52 200 C48 268 60 336 108 402 C140 448 170 476 200 476 C230 476 260 448 292 402 C340 336 352 268 348 200"
      />
      <path className={s.linia} d="M58 226 C26 128 82 28 186 24 C304 18 376 112 342 226" />
      <path className={s.linia} d="M176 52 C118 92 64 128 52 200 M176 52 C226 96 316 112 348 200" />
      <path
        className={s.fi}
        d="M176 52 C112 74 58 112 48 186 M172 40 C112 50 58 92 44 160 M176 52 C240 80 330 104 350 184 M182 40 C250 52 332 86 354 160 M186 31 C262 36 330 70 350 128"
      />

      <Meitat />
      <g transform="translate(400) scale(-1 1)">
        <Meitat />
      </g>

      {/* Nas i llavis */}
      <path className={s.linia} d="M188 268 C189 292 182 308 175 320 C171 332 180 339 190 335" />
      <path
        className={s.linia}
        d="M190 338 C196 343 204 343 210 338 M210 335 C221 339 229 331 225 319"
      />
      <path
        className={s.llavis}
        d="M146 397 C166 384 182 375 191 376 C196 377 198 380 200 382 C202 380 204 377 209 376 C218 375 234 384 254 397 C238 420 220 429 200 429 C180 429 162 420 146 397Z"
      />
      <path className={s.linia} d="M144 397 C164 402 182 399 200 401 C218 399 236 402 256 397" />
      <path className={s.fi} d="M184 440 C194 444 206 444 216 440" />

      <g transform={`translate(${v.x} ${v.y})`}>
        <g className={s.brilli}>
          <path
            className={s.guspira}
            d="M0-44 L1.6-1.6 L44 0 L1.6 1.6 L0 44 L-1.6 1.6 L-44 0 L-1.6-1.6Z"
          />
          <svg x="-16" y="-16" width="32" height="32" overflow="visible">
            <Gemma color={v.color} />
          </svg>
        </g>
      </g>
    </svg>
  );
}
