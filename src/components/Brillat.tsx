import type { Color } from "@/lib/brillis";
import { Gemma } from "./Gemma";
import s from "./Brillat.module.css";

/** Text de titular en què el punt de cada «i» és un brilli. */
export function Brillat({ text, colors }: { text: string; colors: Color[] }) {
  let n = 0;
  return (
    <>
      <span className="nomes-lector">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((paraula, p) => (
          <span key={p}>
            {p > 0 && " "}
            <span className={s.paraula}>
              {paraula.split(/(i)/).map((tros, k) =>
                tros === "i" ? (
                  <span key={k} className={s.i}>
                    ı<Gemma className={s.punt} color={colors[n++ % colors.length]!} />
                  </span>
                ) : (
                  tros
                ),
              )}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
