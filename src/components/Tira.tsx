import type { Color } from "@/lib/brillis";
import { colorDe, LAMINA_INICIAL } from "@/lib/lamina";
import { Gemma } from "./Gemma";
import s from "./Tira.module.css";

/** Una fila de la làmina de debò, amb el fil que aguanta els brillis. */
export function Tira({ fila = 9 }: { fila?: number }) {
  const { columnes, inicial } = LAMINA_INICIAL;
  return (
    <div className={s.tira} aria-hidden="true">
      {[...inicial.slice(fila * columnes, (fila + 1) * columnes)].map((lletra, i) => (
        <Gemma key={i} color={colorDe(lletra) as Color} />
      ))}
    </div>
  );
}
