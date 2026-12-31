import assert from "node:assert/strict";
import { test } from "vitest";
import { llegeix, mouVora, trobaGraella } from "../src/lib/detecta.ts";
import { dibuixa, FILES } from "./ajuda/full.ts";

for (const gir of [0, 0.1, -0.12])
  test(`llegeix una làmina girada ${gir} radians, forats inclosos`, () => {
    const img = dibuixa(FILES, gir);
    const g = trobaGraella(img)!;
    assert.deepEqual([g.columnes, g.files], [8, 10]);
    assert.equal(llegeix(img, g), FILES.join(""));
  });

test("les files es poden afegir i treure per qualsevol vora", () => {
  const img = dibuixa(FILES, 0.1);
  const g = mouVora(trobaGraella(img)!, "dalt", -1);
  assert.equal(g.files, 9);
  assert.equal(llegeix(img, mouVora(g, "dalt", 1)), FILES.join(""));
});

test("sense làmina, no se n’inventa cap", () => {
  assert.equal(trobaGraella(dibuixa([], 0)), null);
});
