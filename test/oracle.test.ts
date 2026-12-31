import assert from "node:assert/strict";
import { test } from "node:test";
import { BRILLIS, type Color } from "../src/lib/brillis.ts";
import { LLOCS, type Lloc } from "../src/lib/llocs.ts";
import { consulta, dataValida, polirProposit, temaDe } from "../src/lib/oracle.ts";
import { TEMA_LLIURE, TEMES } from "../src/lib/temes.ts";

const anna = { nom: "Anna", dia: 14, mes: 3, any: 1990, proposits: ["fer més esport"] };

test("les mateixes dades donen sempre el mateix brilli", () => {
  assert.deepEqual(consulta(anna), consulta({ ...anna }));
});

test("el primer propòsit mana el lloc i el segon, el color", () => {
  const v = consulta({ ...anna, proposits: ["fer més esport", "estalviar"] });
  assert.ok(temaDe("fer més esport").llocs.some(([l]) => l === v.lloc));
  assert.ok(temaDe("estalviar").colors.some(([c]) => c === v.color));
});

test("el blau fosc només surt tocant a Cap d’Any", () => {
  assert.equal(consulta({ ...anna, dia: 31, mes: 12 }).color, "blau");
  assert.notEqual(consulta(anna).color, "blau");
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
  for (const [text, tema] of casos) assert.equal((temaDe(text) as { proposit?: string }).proposit, tema, text);
  assert.equal(temaDe("adoptar un gat"), TEMA_LLIURE);
});

test("tots els llocs i tots els colors poden sortir", () => {
  const llocs = new Set<Lloc>();
  const colors = new Set<Color>();
  for (const { proposit } of TEMES)
    for (const nom of ["Anna", "Biel", "Carla", "Marc", "Ona", "Pau"])
      for (let dia = 1; dia <= 31; dia++) {
        const v = consulta({ nom, dia, mes: 1, any: 1990, proposits: [proposit] });
        llocs.add(v.lloc);
        colors.add(v.color);
        assert.ok(v.numero.text);
      }
  assert.equal(llocs.size, Object.keys(LLOCS).length);
  assert.equal(colors.size, Object.keys(BRILLIS).length);
});

test("dates i textos", () => {
  assert.ok(dataValida(29, 2, 2000));
  assert.ok(!dataValida(31, 4, 1990));
  assert.ok(!dataValida(1, 1, 2090));
  assert.equal(polirProposit("  Vull  Anar al Japó!! "), "anar al Japó");
});
