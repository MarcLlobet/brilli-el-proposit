import type * as Estoc from "../src/lib/estoc.ts";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { compta, LAMINA_INICIAL, type Lamina } from "../src/lib/lamina.ts";
import { CLAU_BONA, GitHub } from "./ajuda/github.ts";

const petita: Lamina = { id: "p", columnes: 3, inicial: "BBBGGG", ara: "BB.GGG" };

/** El mòdul recorda l’última lectura uns segons: cada test en fa servir un d’acabat d’obrir. */
let estoc: typeof Estoc;
beforeEach(async () => {
  vi.resetModules();
  estoc = await import("../src/lib/estoc.ts");
});

describe("el convidat", () => {
  test("llegeix les làmines sense cap clau", async () => {
    new GitHub(estoc.escriu([petita]));
    expect(await estoc.llegeixLamines()).toEqual([petita]);
  });

  test("no torna a preguntar durant uns segons", async () => {
    const github = new GitHub(estoc.escriu([petita]));
    await estoc.llegeixLamines();
    const abans = github.peticions.length;
    await estoc.llegeixLamines();
    expect(github.peticions).toHaveLength(abans);
  });

  test("si GitHub talla les consultes, va directe al fitxer del gist que ja coneix", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const github = new GitHub(estoc.escriu([petita]));
    await estoc.llegeixLamines();
    vi.setSystemTime(Date.now() + 60_000);
    github.gist = estoc.escriu([{ ...petita, ara: "..BGGG" }]);
    github.limit = true;
    expect((await estoc.llegeixLamines())?.[0]?.ara).toBe("..BGGG");
  });

  test("sense connexió, val l’última làmina que ha vist", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const github = new GitHub(estoc.escriu([petita]));
    await estoc.llegeixLamines();
    vi.setSystemTime(Date.now() + 60_000);
    github.connexio = false;
    expect(await estoc.llegeixLamines()).toEqual([petita]);
  });

  test("si no n’ha sabut mai res, no s’inventa cap estoc", async () => {
    new GitHub(null);
    expect(await estoc.llegeixLamines()).toBeNull();
  });
});

describe("qui reparteix", () => {
  test("si el gist no existeix, el crea amb la làmina de la foto", async () => {
    const github = new GitHub(null);
    const { id, nit } = await estoc.obreNit(CLAU_BONA);
    expect(id).toBe("abc");
    expect(nit).toEqual({ lamines: [LAMINA_INICIAL], posats: [] });
    expect(github.llegeix().plata).toBe(compta([LAMINA_INICIAL]).plata);
  });

  test("el que desa és el que llegeixen els altres", async () => {
    new GitHub(estoc.escriu([LAMINA_INICIAL]));
    await estoc.desaNit(CLAU_BONA, "abc", { lamines: [petita], posats: [] });
    expect(await estoc.llegeixLamines()).toEqual([petita]);
  });

  test("amb una clau dolenta no pot fer res", async () => {
    const github = new GitHub(estoc.escriu([petita]));
    await expect(estoc.obreNit("dolenta")).rejects.toThrow("401");
    await expect(estoc.desaNit("dolenta", "abc", { lamines: [], posats: [] })).rejects.toThrow(
      "401",
    );
    expect(github.llegeix().blau).toBe(2);
  });

  test("la clau no va mai enlloc que no sigui l’API de GitHub", async () => {
    const visites: string[] = [];
    new GitHub(estoc.escriu([petita]));
    const real = fetch;
    vi.stubGlobal("fetch", (url: string, init?: RequestInit) => {
      if (new Headers(init?.headers).has("Authorization")) visites.push(new URL(url).host);
      return real(url, init);
    });
    await estoc.obreNit(CLAU_BONA);
    await estoc.desaNit(CLAU_BONA, "abc", { lamines: [petita], posats: [] });
    expect(new Set(visites)).toEqual(new Set(["api.github.com"]));
  });
});
