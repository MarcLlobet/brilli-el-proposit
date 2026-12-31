import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { Escaner } from "../src/app/taulell/Escaner.tsx";
import { type Imatge } from "../src/lib/detecta.ts";
import { dibuixa, FILES } from "./ajuda/full.ts";

let foto: Imatge;
const accepta = vi.fn();
const tanca = vi.fn();

/** jsdom no obre imatges: se li dona feta la que tocaria. */
beforeEach(() => {
  accepta.mockReset();
  tanca.mockReset();
  foto = dibuixa(FILES, 0.05);
  URL.createObjectURL = () => "blob:foto";
  URL.revokeObjectURL = () => undefined;
  HTMLImageElement.prototype.decode = () => Promise.resolve();
  vi.spyOn(HTMLImageElement.prototype, "naturalWidth", "get").mockImplementation(() => foto.width);
  vi.spyOn(HTMLImageElement.prototype, "naturalHeight", "get").mockImplementation(
    () => foto.height,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage: () => undefined,
    getImageData: () => foto,
  } as unknown as null);
});

const titol = () => screen.getByRole("heading", { level: 1 }).firstChild?.textContent;
const puja = async (usuari: ReturnType<typeof userEvent.setup>) =>
  usuari.upload(
    screen.getByLabelText("Fes o tria una foto"),
    new File(["x"], "lamina.jpg", { type: "image/jpeg" }),
  );
const brillis = FILES.join("").replaceAll(".", "").length;

test("de la foto al taulell: columnes, colors i forats", async () => {
  const usuari = userEvent.setup();
  render(<Escaner nova accepta={accepta} tanca={tanca} />);
  await puja(usuari);
  await waitFor(() => expect(titol()).toBe(`N’hi veig ${brillis}`));
  await usuari.click(screen.getByRole("button", { name: "Afegeix-la al taulell" }));
  expect(accepta).toHaveBeenCalledWith(8, FILES.join(""));
});

test("es poden afegir i treure files abans d’acceptar", async () => {
  const usuari = userEvent.setup();
  render(<Escaner nova={false} accepta={accepta} tanca={tanca} />);
  await puja(usuari);
  await usuari.click(await screen.findByRole("button", { name: "Treu una línia per dalt" }));
  expect(screen.getByText("8 columnes i 9 files")).toBeTruthy();
  await usuari.click(screen.getByRole("button", { name: "Posa-la al taulell" }));
  expect(accepta).toHaveBeenCalledWith(8, FILES.slice(1).join(""));
});

test("si no hi ha cap làmina, demana ajuda, i arrossegar una punta torna a mirar", async () => {
  foto = dibuixa([]);
  const usuari = userEvent.setup();
  const { container } = render(<Escaner nova accepta={accepta} tanca={tanca} />);
  await puja(usuari);
  expect((await screen.findByRole("status")).textContent).toContain("No he trobat la làmina");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: /Afegeix-la/ }).disabled).toBe(true);

  const svg = container.querySelector<SVGSVGElement>("svg[viewBox='0 0 420 520']")!;
  svg.getBoundingClientRect = () => new DOMRect(0, 0, 420, 520);
  svg.setPointerCapture = () => undefined;
  const punta = svg.querySelector("g:last-of-type")!;
  fireEvent.pointerDown(punta, { pointerId: 1 });
  fireEvent.pointerMove(svg, { clientX: 30, clientY: 9999 });
  fireEvent.pointerUp(svg);
  const [cercle] = svg.querySelectorAll("g:last-of-type circle");
  expect([cercle?.getAttribute("cx"), cercle?.getAttribute("cy")]).toEqual(["30", "520"]);
});

test("una foto que no s’obre no ho trenca, i es pot tornar al taulell", async () => {
  HTMLImageElement.prototype.decode = () => Promise.reject(new Error("no és cap imatge"));
  const usuari = userEvent.setup();
  render(<Escaner nova accepta={accepta} tanca={tanca} />);
  await puja(usuari);
  expect((await screen.findByRole("status")).textContent).toContain("No he pogut obrir");
  await usuari.click(screen.getByRole("button", { name: "Torna al taulell" }));
  expect(tanca).toHaveBeenCalled();
});
