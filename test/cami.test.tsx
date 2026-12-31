/** El camí sencer: del formulari a la cara, i del taulell als convidats. Només GitHub és de mentida. */
import { act, fireEvent, renderHook, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { useConvidats } from "../src/lib/convidats.ts";
import { escriu, llegeixLamines } from "../src/lib/estoc.ts";
import { BUIT, LAMINA_INICIAL, type Lamina } from "../src/lib/lamina.ts";
import { CLAU } from "../src/lib/taulell.ts";
import { CLAU_BONA, GitHub } from "./ajuda/github.ts";
import { demanaBrilli, obreWeb, ruta, titol } from "./ajuda/web.tsx";

const marc = {
  nom: "Marc",
  dia: "14",
  mes: "de març",
  any: "1989",
  proposits: ["viatjar més", "crear més"],
};
const buida: Lamina = { ...LAMINA_INICIAL, ara: BUIT.repeat(LAMINA_INICIAL.ara.length) };
const sensePlata: Lamina = { ...LAMINA_INICIAL, ara: LAMINA_INICIAL.ara.replaceAll("S", BUIT) };

let github: GitHub;
let ara = Date.now();

beforeEach(() => {
  // L’última lectura del gist es recorda uns segons: cada test passa una hora més tard.
  ara += 3_600_000;
  vi.useFakeTimers({ toFake: ["Date"], now: ara });
  oblidaConvidats();
  github = new GitHub(escriu([LAMINA_INICIAL]));
});

/** Com si una altra pestanya hagués buidat la llista. */
function oblidaConvidats() {
  const { result, unmount } = renderHook(useConvidats);
  act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "brilli-el-proposit" })));
  expect(result.current).toEqual([]);
  unmount();
}

const passaEstona = () => vi.setSystemTime((ara += 60_000));

describe("el convidat", () => {
  test("omple el formulari i rep el lloc, el color i els perquès", async () => {
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, marc);
    await waitFor(() => expect(titol()).toBe("Marc, un brilli de plata a la templa dreta"));

    const text = document.body.textContent;
    expect(text).toContain("Les temples són el palau dels viatges");
    expect(text).toContain("La plata és metall");
    expect(text).toContain("Ets serp de terra");
    expect(text).toContain("«El 2027 vull viatjar més i crear més.»");
    expect(screen.getByRole("img", { name: /a la templa dreta/ })).toBeTruthy();
  });

  test("veu el seu animal tan bon punt escriu la data", async () => {
    const { usuari } = obreWeb();
    await usuari.type(screen.getByLabelText("Dia"), "1");
    await usuari.selectOptions(screen.getByLabelText("Mes"), "de gener");
    await usuari.type(screen.getByLabelText("Any"), "1991");
    expect(screen.getByText(/Ets cavall de metall/)).toBeTruthy();
  });

  test("demanar brillis moltes vegades no en resta cap", async () => {
    const { usuari } = obreWeb();
    const abans = github.gist;
    for (let i = 0; i < 3; i++) {
      await demanaBrilli(usuari, marc);
      await usuari.click(await screen.findByRole("link", { name: "Ara un altre convidat" }));
    }
    expect(github.gist).toBe(abans);
    expect(github.escriptures).toBe(0);
  });

  test("pot escriure el propòsit amb les seves paraules", async () => {
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, { ...marc, proposits: [], propi: "Vull estalviar per un pis!" });
    await waitFor(() => expect(titol()).toContain("a l’aleta dreta del nas"));
    expect(screen.getAllByText("estalviar per un pis").length).toBeGreaterThan(0);
  });

  test("no pot triar més de dos propòsits", async () => {
    const { usuari } = obreWeb();
    await usuari.click(screen.getByLabelText("estalviar"));
    await usuari.click(screen.getByLabelText("dir que no"));
    expect(screen.getByLabelText<HTMLInputElement>("crear més").disabled).toBe(true);
    await usuari.click(screen.getByLabelText("estalviar"));
    expect(screen.getByLabelText<HTMLInputElement>("crear més").disabled).toBe(false);
  });

  test.each([
    ["el nom", { ...marc, nom: "" }, "Escriu el teu nom."],
    ["una data que existeixi", { ...marc, dia: "31", mes: "d’abril" }, /Aquesta data no existeix/],
    ["un propòsit", { ...marc, proposits: [] }, /Tria un propòsit/],
  ])("si falta %s, l’hi diu i no va enlloc", async (_, respostes, missatge) => {
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, respostes);
    expect((await screen.findByRole("alert")).textContent).toMatch(missatge);
    expect(ruta()).toBe("/");
  });

  test("sense connexió també rep el seu brilli", async () => {
    localStorage.clear();
    github.connexio = false;
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, marc);
    await waitFor(() => expect(titol()).toContain("Marc, un brilli"));
  });

  test("un enllaç d’un altre mòbil explica què passa", () => {
    obreWeb("/brilli?id=no-hi-es");
    expect(titol()).toBe("Aquest brilli no és en aquest mòbil");
  });

  test("troba els que ha demanat a la llista, i els pot treure", async () => {
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, marc);
    await usuari.click(await screen.findByRole("link", { name: "Mira els brillis de tothom" }));
    expect(screen.getByRole("link", { name: /Marc/ }).textContent).toContain("de plata");
    await usuari.click(screen.getByRole("button", { name: "Treu Marc de la llista" }));
    expect(screen.queryByRole("link", { name: /Marc/ })).toBeNull();
  });
});

describe("quan s’acaben", () => {
  test("no es reparteix cap color que ja no hi sigui, i s’explica", async () => {
    github.gist = escriu([sensePlata]);
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, marc);
    await waitFor(() => expect(titol()).toContain("Marc, un brilli"));
    expect(titol()).not.toContain("plata");
    expect(document.body.textContent).toContain("de brillis de metall ja no en queden");
  });

  test("si no en queda cap, ho diu i no en promet", async () => {
    github.gist = escriu([buida]);
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, marc);
    expect((await screen.findByRole("alert")).textContent).toContain("S’han acabat els brillis");
    expect(ruta()).toBe("/");
  });

  test("si s’acaba després de demanar-lo, en proposa un altre sense canviar-lo sol", async () => {
    const { usuari } = obreWeb();
    await demanaBrilli(usuari, marc);
    await waitFor(() => expect(titol()).toContain("de plata"));

    github.gist = escriu([sensePlata]);
    passaEstona();
    fireEvent(document, new Event("visibilitychange"));
    const boto = await screen.findByRole("button", { name: /demana’n un/ });
    expect(titol()).toContain("de plata");
    await usuari.click(boto);
    expect(titol()).not.toContain("plata");
  });
});

describe("del taulell als convidats", () => {
  /** jsdom no maqueta: la làmina fa 160 × 350, o sigui 10 píxels per brilli. */
  const toca = (columna: number, fila: number) => {
    const full = screen.getByRole("group", { name: "Làmina de brillis" });
    full.getBoundingClientRect = () => new DOMRect(0, 0, 160, 350);
    full.setPointerCapture = () => undefined;
    const on = { clientX: columna * 10 + 5, clientY: fila * 10 + 5, pointerId: 1 };
    fireEvent.pointerDown(full, on);
    return { full, on };
  };
  const treu = (columna: number, fila: number) => {
    const { full, on } = toca(columna, fila);
    fireEvent.pointerUp(full, on);
  };

  async function obreTaulell() {
    const web = obreWeb("/taulell");
    await web.usuari.type(screen.getByLabelText("Clau de GitHub"), CLAU_BONA);
    await web.usuari.click(screen.getByRole("button", { name: "Obre el taulell" }));
    await waitFor(() => expect(titol()).toBe("En queden 560"));
    return web;
  }

  test("en Marc treu un brilli i el convidat ja no el veu a l’estoc", async () => {
    await obreTaulell();
    treu(0, 0);
    expect(titol()).toBe("En queden 559");
    await waitFor(() => expect(github.llegeix().daurat).toBe(36));
    passaEstona();
    expect((await llegeixLamines())?.[0]?.ara[0]).toBe(BUIT);
  });

  test("en Marc els treu tots i el convidat es queda sense", async () => {
    const { usuari, unmount } = await obreTaulell();
    await usuari.click(screen.getByRole("button", { name: "Treu-los tots" }));
    await waitFor(() => expect(github.llegeix().plata).toBe(0));
    unmount();
    passaEstona();

    const convidat = obreWeb();
    await demanaBrilli(convidat.usuari, marc);
    expect((await screen.findByRole("alert")).textContent).toContain("S’han acabat els brillis");
  });

  test("lliscar de costat en treu uns quants; desplaçar la pàgina, cap", async () => {
    await obreTaulell();
    const { full, on } = toca(2, 3);
    fireEvent.pointerMove(full, { ...on, clientX: 65 });
    fireEvent.pointerUp(full, on);
    expect(titol()).toBe("En queden 555");

    const scroll = toca(0, 10);
    fireEvent.pointerCancel(scroll.full, scroll.on);
    fireEvent.pointerUp(scroll.full, scroll.on);
    expect(titol()).toBe("En queden 555");
  });

  test("els brillis es tornen, es pinten d’un altre color i es desfà", async () => {
    const { usuari } = await obreTaulell();
    treu(0, 0);
    await usuari.click(screen.getByRole("button", { name: "Torna" }));
    treu(0, 0);
    expect(titol()).toBe("En queden 560");

    await usuari.click(screen.getByRole("button", { name: /Pinta brillis blau fosc/ }));
    treu(0, 0);
    await waitFor(() => expect(github.llegeix().blau).toBe(3));
    await usuari.click(screen.getByRole("button", { name: "Desfés" }));
    await waitFor(() => expect(github.llegeix().blau).toBe(2));
  });

  test("la clau no surt enlloc més que del mòbil d’en Marc", async () => {
    await obreTaulell();
    treu(0, 0);
    await waitFor(() => expect(github.escriptures).toBe(1));
    expect(github.gist).not.toContain(CLAU_BONA);
    expect(localStorage.getItem(CLAU)).toBe(CLAU_BONA);
    expect(within(document.body).queryByText(CLAU_BONA)).toBeNull();
  });

  test("el convidat ensenya el codi, en Marc li dona un brilli, i tothom ho veu", async () => {
    const convidat = obreWeb();
    await demanaBrilli(convidat.usuari, marc);
    await screen.findByRole("img", { name: "Codi QR per a en Marc" });
    await convidat.usuari.click(screen.getByLabelText("Que s’hi vegi també el meu propòsit"));
    // Amb la clau desada, el mateix codi surt també com a enllaç.
    localStorage.setItem(CLAU, CLAU_BONA);
    await convidat.usuari.click(screen.getByLabelText("Que s’hi vegi també el meu propòsit"));
    const enllac = screen.getByRole<HTMLAnchorElement>("link", { name: /Soc en Marc/ }).href;
    expect(enllac).not.toContain("1989");
    convidat.unmount();

    // El mòbil d’en Marc
    passaEstona();
    location.hash = new URL(enllac).hash;
    const taulell = obreWeb("/taulell");
    expect(await screen.findByRole("heading", { name: "Marc" })).toBeTruthy();
    // Li havia tocat plata, però n’hi dona un de daurat: compta el que dona.
    treu(0, 0);
    await waitFor(() => expect(github.llegeix().posats).toHaveLength(1));
    expect(github.llegeix().daurat).toBe(36);
    expect(github.gist).not.toContain("1989");
    expect(screen.queryByRole("heading", { name: "Marc" })).toBeNull();
    expect(location.hash).toBe("");
    taulell.unmount();

    // El mòbil de qualsevol altre
    localStorage.clear();
    oblidaConvidats();
    passaEstona();
    obreWeb("/lamina");
    const llista = screen.getByRole("list", { name: "Brillis de tothom" });
    await waitFor(() => expect(llista.textContent).toContain("Marcdaurat, a la templa dreta"));
  });
});
