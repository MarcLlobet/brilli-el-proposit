import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { escriu } from "../src/lib/estoc.ts";
import { type Lamina } from "../src/lib/lamina.ts";
import { CLAU, creaTaulell } from "../src/lib/taulell.ts";
import { CLAU_BONA, GitHub } from "./ajuda/github.ts";

const petita: Lamina = { id: "p", columnes: 3, inicial: "BBBGGG", ara: "BBBGGG" };
let github: GitHub;
let taulell: ReturnType<typeof creaTaulell>;

const alGist = () => github.llegeix().lamines.map((l) => l.ara.join(""));
const aLaPantalla = () => taulell.estat().lamines?.map((l) => l.ara);
const desat = (...esperat: string[]) => vi.waitFor(() => expect(alGist()).toEqual(esperat));

beforeEach(async () => {
  github = new GitHub(escriu([petita]));
  taulell = creaTaulell();
  await taulell.obre(CLAU_BONA);
});
afterEach(() => localStorage.clear());

test("treure un brilli es veu a l’instant i arriba al gist", async () => {
  taulell.posa("p", [[0, "."]]);
  expect(aLaPantalla()).toEqual([".BBGGG"]);
  await desat(".BBGGG");
  expect(github.llegeix().blau).toBe(2);
});

test("tocar un forat amb «Treu» no desa res ni es pot desfer", () => {
  taulell.posa("p", [[0, "B"]]);
  taulell.posa("p", [[99, "."]]);
  taulell.posa("no-hi-és", [[0, "."]]);
  expect(github.escriptures).toBe(0);
  expect(taulell.estat().potDesfer).toBe(false);
});

test("molts tocs seguits acaben tots al gist amb poques escriptures", async () => {
  for (let i = 0; i < 6; i++) taulell.posa("p", [[i, "."]]);
  await desat("......");
  expect(github.escriptures).toBeLessThan(6);
});

test("desfer va enrere pas a pas", async () => {
  taulell.posa("p", [
    [0, "."],
    [1, "."],
  ]);
  taulell.posa("p", [[5, "V"]]);
  taulell.desfes();
  expect(aLaPantalla()).toEqual(["..BGGG"]);
  taulell.desfes();
  taulell.desfes();
  expect(taulell.estat().potDesfer).toBe(false);
  await desat("BBBGGG");
});

describe("més d’una làmina", () => {
  test("se n’afegeixen, s’eliminen i es desfà", async () => {
    taulell.afegeix(2, "VVVV");
    await desat("BBBGGG", "VVVV");
    taulell.elimina("p");
    await desat("VVVV");
    taulell.desfes();
    await vi.waitFor(() => expect(alGist().toSorted()).toEqual(["BBBGGG", "VVVV"]));
  });

  test("una foto nova substitueix la que hi havia, i es pot tornar enrere", async () => {
    taulell.posa("p", [[0, "."]]);
    taulell.afegeix(2, "VVVV", "p");
    await desat("VVVV");
    taulell.desfes();
    await desat(".BBGGG");
  });
});

describe("sense connexió", () => {
  test("es continua treballant, i tot es desa quan torna", async () => {
    github.connexio = false;
    taulell.posa("p", [[0, "."]]);
    taulell.posa("p", [[1, "."]]);
    await vi.waitFor(() => expect(taulell.estat().avis).toContain("Sense connexió"));
    expect(aLaPantalla()).toEqual(["..BGGG"]);
    expect(alGist()).toEqual(["BBBGGG"]);

    github.connexio = true;
    await taulell.sincronitza();
    expect(alGist()).toEqual(["..BGGG"]);
    expect(taulell.estat().avis).toBe("");
  });

  test("ni recarregant la pàgina es perd cap brilli donat", async () => {
    github.connexio = false;
    taulell.posa("p", [[3, "."]]);
    await vi.waitFor(() => expect(taulell.estat().avis).toContain("Sense connexió"));

    github.connexio = true;
    const recarregat = creaTaulell();
    const atura = recarregat.engega();
    await desat("BBB.GG");
    atura();
  });
});

test("si el gist ha canviat des d’un altre lloc, no l’esborra", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  github.gist = escriu([{ ...petita, ara: "BBBGG." }]);
  vi.setSystemTime(Date.now() + 60_000);
  taulell.posa("p", [[0, "."]]);
  await desat(".BBGG.");
});

describe("la clau", () => {
  test("si és bona, es recorda; si és dolenta, s’oblida i s’explica", async () => {
    expect(localStorage.getItem(CLAU)).toBe(CLAU_BONA);
    const altre = creaTaulell();
    await altre.obre("dolenta");
    expect(altre.estat().lamines).toBeNull();
    expect(altre.estat().avis).toContain("no reconeix aquesta clau");
    expect(localStorage.getItem(CLAU)).toBeNull();
  });

  test("sense connexió no es dona la culpa a la clau", async () => {
    github.connexio = false;
    const altre = creaTaulell();
    await altre.obre(CLAU_BONA);
    expect(altre.estat().avis).toContain("No hi ha connexió");
    expect(localStorage.getItem(CLAU)).toBe(CLAU_BONA);
  });
});

test("es torna a posar al dia quan torna la connexió, i para quan es tanca", async () => {
  const recarregat = creaTaulell();
  const atura = recarregat.engega();
  await vi.waitFor(() => expect(recarregat.estat().lamines).not.toBeNull());
  github.connexio = false;
  recarregat.posa("p", [[2, "."]]);
  await vi.waitFor(() => expect(recarregat.estat().avis).not.toBe(""));
  github.connexio = true;
  window.dispatchEvent(new Event("online"));
  await desat("BB.GGG");
  atura();
  const abans = github.peticions.length;
  window.dispatchEvent(new Event("online"));
  expect(github.peticions).toHaveLength(abans);
});
