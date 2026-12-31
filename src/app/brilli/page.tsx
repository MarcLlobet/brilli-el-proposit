import { Suspense } from "react";
import { cartell } from "@/components/tema";
import { Resultat } from "./Resultat";

export default function Pagina() {
  return (
    <Suspense fallback={<main style={cartell("plata")} />}>
      <Resultat />
    </Suspense>
  );
}
