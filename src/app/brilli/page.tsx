import { Suspense } from "react";
import { accent } from "@/components/tema";
import { Resultat } from "./Resultat";

export default function Pagina() {
  return (
    <Suspense fallback={<main style={accent("plata")} />}>
      <Resultat />
    </Suspense>
  );
}
