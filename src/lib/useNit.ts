"use client";

import { useEffect, useState } from "react";
import { llegeixNit } from "./estoc.ts";
import type { Nit } from "./posats.ts";

/** El que hi ha al gist. Es torna a mirar cada cop que es torna a la pàgina. */
export function useNit() {
  const [nit, setNit] = useState<Nit | null>(null);
  useEffect(() => {
    const mira = () => {
      if (document.visibilityState === "visible") void llegeixNit().then(setNit);
    };
    mira();
    document.addEventListener("visibilitychange", mira);
    return () => document.removeEventListener("visibilitychange", mira);
  }, []);
  return nit;
}
