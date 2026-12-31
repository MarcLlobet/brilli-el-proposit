import type { Metadata } from "next";
import { accent } from "@/components/tema";
import { Taulell } from "./Taulell";
import s from "./taulell.module.css";

export const metadata: Metadata = { title: "Taulell de brillis", robots: { index: false } };

export default function Pagina() {
  return (
    <main className={s.taulell} style={accent("plata")}>
      <Taulell />
    </main>
  );
}
