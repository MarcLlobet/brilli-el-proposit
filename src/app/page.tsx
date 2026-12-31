import { Brillat } from "@/components/Brillat";
import { cartell } from "@/components/tema";
import { Formulari } from "./Formulari";
import s from "./page.module.css";

export default function Inici() {
  return (
    <main className={s.inici} style={cartell("fucsia")}>
      <header className={s.capcalera}>
        <h1 className={s.titol}>
          <span className={s.gran}><Brillat text="brilli" colors={["llima", "turquesa"]} /></span>{" "}
          <span className={s.petit}><Brillat text="el propòsit" colors={["daurat"]} /></span>
        </h1>
        <p className={s.entrada}>
          Omple la frase i sabràs on t’has de posar el brilli, de quin color, i què hi té a veure amb el que vols fer aquest any.
        </p>
      </header>
      <Formulari />
    </main>
  );
}
