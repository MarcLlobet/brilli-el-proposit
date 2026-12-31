import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type AnchorHTMLAttributes, useSyncExternalStore } from "react";
import { vi } from "vitest";
import Inici from "../../src/app/page.tsx";
import Brilli from "../../src/app/brilli/page.tsx";
import Lamina from "../../src/app/lamina/page.tsx";
import Taulell from "../../src/app/taulell/page.tsx";

/** L’adreça on és el navegador, compartida entre el router i els enllaços. */
const barra = vi.hoisted(() => {
  let ruta = "/";
  const oients = new Set<() => void>();
  return {
    ara: () => ruta,
    ves: (nova: string) => {
      ruta = nova;
      oients.forEach((avisa) => avisa());
    },
    subscriu: (avisa: () => void) => {
      oients.add(avisa);
      return () => void oients.delete(avisa);
    },
  };
});

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: barra.ves, prefetch: () => undefined }),
  useSearchParams: () => new URL(barra.ara(), "http://web").searchParams,
}));

vi.mock("next/link", () => ({
  default: ({ href = "/", ...resta }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a
      {...resta}
      href={href}
      onClick={(e) => {
        e.preventDefault();
        barra.ves(href);
      }}
    />
  ),
}));

const PAGINES: Record<string, () => React.ReactNode> = {
  "/": Inici,
  "/brilli": Brilli,
  "/lamina": Lamina,
  "/taulell": Taulell,
};

function Web() {
  const ruta = useSyncExternalStore(barra.subscriu, barra.ara);
  const Pagina = PAGINES[new URL(ruta, "http://web").pathname]!;
  return <Pagina key={ruta} />;
}

export function obreWeb(ruta = "/") {
  barra.ves(ruta);
  return { usuari: userEvent.setup(), ...render(<Web />) };
}

export const ruta = barra.ara;
export const titol = () => screen.getByRole("heading", { level: 1 }).firstChild?.textContent;

export interface Respostes {
  nom?: string;
  dia?: string;
  mes?: string;
  any?: string;
  proposits?: string[];
  propi?: string;
}

/** Omple el formulari com ho faria un convidat i demana el brilli. */
export async function demanaBrilli(
  usuari: ReturnType<typeof userEvent.setup>,
  { nom, dia, mes, any, proposits = [], propi }: Respostes,
) {
  if (nom) await usuari.type(screen.getByLabelText("Em dic"), nom);
  if (dia) await usuari.type(screen.getByLabelText("Dia"), dia);
  if (mes) await usuari.selectOptions(screen.getByLabelText("Mes"), mes);
  if (any) await usuari.type(screen.getByLabelText("Any"), any);
  for (const p of proposits) await usuari.click(screen.getByLabelText(p));
  if (propi) await usuari.type(screen.getByLabelText("O amb les teves paraules"), propi);
  await usuari.click(screen.getByRole("button", { name: /Troba’m el brilli/ }));
}
