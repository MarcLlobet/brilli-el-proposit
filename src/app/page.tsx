import { Brillat } from "@/components/Brillat";
import { Tira } from "@/components/Tira";
import { accent } from "@/components/tema";
import { Formulari } from "./Formulari";
import s from "./page.module.css";

export default function Inici() {
  return (
    <main className={s.inici} style={accent("turquesa")}>
      <header className={s.capcalera}>
        <h1 className={s.titol}>
          <span className={s.gran}>
            <Brillat text="brilli" colors={["fucsia", "turquesa"]} />
          </span>{" "}
          <span className={s.petit}>
            <Brillat text="el propòsit" colors={["daurat"]} />
          </span>
        </h1>
        <Tira />
        <p className={s.entrada}>
          Comença l’any de la Cabra. Digue’ns quan vas néixer i què vols fer, i sabràs quin brilli
          et falta i a quin racó de la cara porta sort.
        </p>
      </header>
      <Formulari />
    </main>
  );
}
