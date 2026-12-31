"use client";

import { useSyncExternalStore } from "react";
import type { Convidat } from "./oracle.ts";

const CLAU = "brilli-el-proposit";
const BUIT: Convidat[] = [];
const oients = new Set<() => void>();
let memoria: Convidat[] | null = null;

function llegeix(): Convidat[] {
  if (memoria) return memoria;
  try {
    const desat: unknown = JSON.parse(localStorage.getItem(CLAU) ?? "[]");
    memoria = Array.isArray(desat) ? (desat as Convidat[]) : BUIT;
  } catch {
    memoria = BUIT;
  }
  return memoria;
}

function desa(llista: Convidat[]) {
  memoria = llista;
  try {
    localStorage.setItem(CLAU, JSON.stringify(llista));
  } catch {
    // Sense emmagatzematge (navegació privada) el web funciona igual fins que es tanca.
  }
  oients.forEach((avisa) => avisa());
}

function subscriu(avisa: () => void) {
  const altraPestanya = (e: StorageEvent) => {
    if (e.key !== CLAU) return;
    memoria = null;
    avisa();
  };
  oients.add(avisa);
  window.addEventListener("storage", altraPestanya);
  return () => {
    oients.delete(avisa);
    window.removeEventListener("storage", altraPestanya);
  };
}

/** null mentre encara no hem pogut mirar el localStorage (HTML estàtic). */
export const useConvidats = () =>
  useSyncExternalStore<Convidat[] | null>(subscriu, llegeix, () => null);

export function afegeix(dades: Omit<Convidat, "id">): Convidat {
  const convidat = {
    ...dades,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  };
  desa([...llegeix(), convidat]);
  return convidat;
}

export const treu = (id: string) => desa(llegeix().filter((c) => c.id !== id));

export const canvia = (id: string, canvis: Partial<Convidat>) =>
  desa(llegeix().map((c) => (c.id === id ? { ...c, ...canvis } : c)));
