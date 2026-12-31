import { expect, test } from "vitest";
import { escriu, interpretaNit } from "../src/lib/estoc.ts";
import {
  descriu,
  enllacPosat,
  llegeixPosat,
  type Posat,
  posatDeLEnllac,
} from "../src/lib/posats.ts";

const ona: Posat = {
  id: "a1",
  nom: "Ona & Cia #1",
  color: "blau",
  lloc: "cuaUll",
  costat: "dreta",
  proposit: "dir que no",
};

test("el que va al QR és el que en surt", () => {
  const enllac = enllacPosat(ona, "https://web/taulell/");
  expect(posatDeLEnllac(new URL(enllac).hash)).toEqual(ona);
  expect(new URL(enllac).search).toBe("");
});

test("un codi que no és nostre no apunta ningú", () => {
  for (const ancora of ["", "#", "#hola", "#id=1&nom=X&color=xarol&lloc=nas"])
    expect(posatDeLEnllac(ancora)).toBeNull();
  expect(llegeixPosat({ ...ona, lloc: "toString" })).toBeNull();
});

test("els noms llarguíssims es retallen", () => {
  expect(llegeixPosat({ ...ona, nom: "a".repeat(500) })?.nom).toHaveLength(80);
});

test("el gist guarda els posats, i descarta els que algú hagi espatllat", () => {
  expect(interpretaNit(escriu([], [ona]))).toEqual({ lamines: [], posats: [ona] });
  expect(interpretaNit('{"lamines": [], "posats": [null, {"nom": "X"}, 3]}').posats).toEqual([]);
  expect(interpretaNit('{"lamines": []}').posats).toEqual([]);
});

test("es descriu com es veu a la cara", () => {
  expect(descriu(ona)).toBe("blau fosc, a la cua de l’ull dret");
});
