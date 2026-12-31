import assert from "node:assert/strict";
import { test } from "vitest";
import { ANIMALS, anyXines, carta, elementsPerFalta } from "../src/lib/astres.ts";
import type { Color } from "../src/lib/brillis.ts";
import { escriu, interpreta } from "../src/lib/estoc.ts";
import { elementDe } from "../src/lib/horoscop.ts";
import {
  aplica,
  COLORS,
  compta,
  LAMINA_INICIAL,
  suma,
  total,
  type Canvis,
  type Estoc,
  type Lamina,
} from "../src/lib/lamina.ts";
import { LLISTA } from "../src/lib/llista.ts";
import { LLOCS } from "../src/lib/llocs.ts";
import {
  colorsPerOrdre,
  consulta,
  dataValida,
  polirProposit,
  temaDe,
  triaColor,
} from "../src/lib/oracle.ts";
import { TEMA_LLIURE, TEMES } from "../src/lib/temes.ts";

const anna = { nom: "Anna", dia: 14, mes: 3, any: 1990, proposits: ["fer més esport"] };
const ESTOC_INICIAL = compta([LAMINA_INICIAL]);
const estocAmb = (canvis: Partial<Estoc>): Estoc => ({ ...ESTOC_INICIAL, ...canvis });

test("l’any xinès comença quan toca", () => {
  assert.equal(anyXines(5, 2, 1989), 1988);
  assert.equal(anyXines(6, 2, 1989), 1989);
  assert.equal(anyXines(4, 2, 2000), 1999);
  assert.equal(anyXines(5, 2, 2000), 2000);
  assert.equal(anyXines(31, 12, 1954), 1954);
});

test("animals, elements i pilar del dia coneguts", () => {
  const c = carta(1, 1, 2000, 2027);
  assert.deepEqual([c.animal, c.element, c.jo], ["conill", "terra", "terra"]);
  const serp = carta(14, 3, 1989, 2027);
  assert.deepEqual([serp.animal, serp.element, serp.yang, serp.edat], ["serp", "terra", false, 39]);
  assert.equal(carta(1, 6, 1991, 2027).animal, "cabra");
  assert.equal(new Set(ANIMALS).size, 12);
});

test("el color és de l’element que més falta", () => {
  const { carta: c, color } = consulta(anna);
  assert.equal(elementDe(color), elementsPerFalta(c)[0]);
});

test("les cabres van de vermell: és el seu any", () => {
  assert.equal(consulta({ ...anna, any: 1991 }).color, "vermell");
  assert.equal(triaColor({ dia: 14, mes: 3, any: 1991 }, estocAmb({ vermell: 0 })), "fucsia");
});

test("si un color s’acaba, en toca un altre; si s’acaben tots, cap", () => {
  const primer = triaColor(anna, ESTOC_INICIAL)!;
  assert.notEqual(triaColor(anna, estocAmb({ [primer]: 0 })), primer);
  assert.equal(triaColor(anna, compta(interpreta("{}"))), null);
  assert.equal(new Set(colorsPerOrdre(anna)).size, COLORS.length);
});

test("la làmina transcrita és sencera", () => {
  assert.equal(LAMINA_INICIAL.inicial.length, 560);
  assert.equal(
    Object.values(ESTOC_INICIAL).reduce((a, b) => a + b),
    560,
  );
  assert.ok(COLORS.every((c) => ESTOC_INICIAL[c] > 0));
});

test("el blau fosc es reserva per a Cap d’Any", () => {
  assert.equal(consulta({ ...anna, dia: 31, mes: 12 }).color, "blau");
  assert.equal(colorsPerOrdre(anna).at(-1), "blau");
});

const una = [LAMINA_INICIAL];
const petita: Lamina = { id: "p", columnes: 3, inicial: "BBBGGG", ara: "BB.GGG" };

test("treure i canviar brillis de la làmina", () => {
  const e = compta(aplica(una, { brillis: { "foto:0": ".", "foto:1": "B" } }));
  assert.deepEqual([e.daurat, e.plata, e.blau], [36, 150, 3]);
});

test("afegir i treure làmines", () => {
  const dues = aplica(una, { noves: [petita], brillis: { "p:0": "." } });
  assert.equal(total(compta(dues)), 564);
  assert.deepEqual(
    aplica(dues, { tretes: ["foto"] }).map((l) => l.ara),
    [".B.GGG"],
  );
});

test("els canvis pendents se sumen i es poden repetir", () => {
  const passos: Canvis[] = [
    { noves: [petita] },
    { brillis: { "p:1": "." } },
    { tretes: ["foto"] },
    { tretes: ["p"] },
    { noves: [{ ...petita, ara: "B..GGG" }] },
  ];
  const junts = passos.reduce(suma, {});
  const pasAPas = passos.reduce((l, c) => aplica(l, c), una);
  assert.deepEqual(aplica(una, junts), pasAPas);
  assert.deepEqual(aplica(aplica(una, junts), junts), pasAPas);
});

test("el gist va i torna, i no es trenca si s’edita malament", () => {
  const l = aplica(una, { noves: [petita], brillis: { "foto:5": ".", "foto:559": "E" } });
  assert.deepEqual(interpreta(escriu(l)), l);
  assert.deepEqual(interpreta('{"lamines": []}'), []);
  assert.equal(total(compta(interpreta('{"lamines": [{"ara": ["DS?x", 7]}, {}]}'))), 2);
});

test("un gist de la versió anterior, amb una sola làmina", () => {
  assert.equal(total(compta(interpreta('{"lamina": ["DSl", "BB"]}'))), 5);
});

test("un gist antic, només amb quantitats, es converteix en làmina", () => {
  const e = compta(interpreta('{"plata": 3, "verd": -2, "lila": "molts", "blau": 9}'));
  assert.deepEqual([e.plata, e.verd, e.lila, e.blau], [3, 0, 0, 2]);
});

test("el primer propòsit mana el lloc, i cada tema té el seu", () => {
  assert.equal(consulta({ ...anna, proposits: ["estalviar", "crear més"] }).lloc, "nas");
  assert.equal(new Set([...TEMES, TEMA_LLIURE].map((t) => t.lloc)).size, Object.keys(LLOCS).length);
});

test("en una festa surten colors variats", () => {
  const compte = new Map<Color, number>();
  for (let any = 1984; any <= 1996; any++)
    for (let mes = 1; mes <= 12; mes++)
      for (let dia = 1; dia <= 28; dia++) {
        const c = triaColor({ dia, mes, any }, null)!;
        compte.set(c, (compte.get(c) ?? 0) + 1);
      }
  const total = [...compte.values()].reduce((a, b) => a + b);
  console.log(
    Object.fromEntries([...compte].map(([c, n]) => [c, `${Math.round((n / total) * 100)}%`])),
  );
  assert.ok(Math.max(...compte.values()) / total < 0.35);
});

test("cada propòsit del formulari es reconeix pel seu tema", () => {
  for (const t of TEMES) assert.equal(temaDe(t.proposit), t);
});

test("els propòsits escrits a mà van a parar on toca", () => {
  const casos: [string, string][] = [
    ["Córrer una marató", "fer més esport"],
    ["dejar de fumar", "deixar un mal hàbit"],
    ["aprendre xinès", "aprendre coses noves"],
    ["escriure un llibre", "crear més"],
    ["anar al Japó", "viatjar més"],
    ["dormir vuit hores", "anar amb més calma"],
    ["trobar parella", "enamorar-me"],
    ["trucar més a la mare", "veure més els amics"],
    ["deixar la feina", "canviar de feina"],
    ["posar límits", "dir que no"],
    ["parlar millor anglès", "aprendre coses noves"],
    ["no beure tant", "deixar un mal hàbit"],
    ["passar més temps amb la família", "veure més els amics"],
    ["pagar la hipoteca", "estalviar"],
  ];
  for (const [text, tema] of casos)
    assert.equal((temaDe(text) as { proposit?: string }).proposit, tema, text);
  assert.equal(temaDe("adoptar un gat"), TEMA_LLIURE);
});

test("dates i textos", () => {
  assert.ok(dataValida(29, 2, 2000));
  assert.ok(!dataValida(31, 4, 1990));
  assert.ok(!dataValida(1, 1, 2090));
  assert.equal(polirProposit("  Vull  Anar al Japó!! "), "anar al Japó");
});

test("el formulari ofereix tots els propòsits, cadascun amb el seu color", () => {
  assert.deepEqual(LLISTA.map(([p]) => p).toSorted(), TEMES.map((t) => t.proposit).toSorted());
  assert.equal(new Set(LLISTA.map(([, color]) => color)).size, LLISTA.length);
});
