import assert from "node:assert/strict";
import { test } from "node:test";
import { llegeix, mouVora, trobaGraella, type Imatge } from "../src/lib/detecta.ts";

const RGB: Record<string, [number, number, number]> = {
  F: [205, 40, 120], G: [70, 160, 40], T: [20, 135, 165], V: [175, 30, 40], D: [205, 150, 30], L: [125, 70, 160],
};

/** Una làmina de mentida, inclinada, amb un punt de llum a cada brilli. */
function dibuixa(files: string[], gir: number): Imatge {
  const [width, height, pas] = [420, 520, 34];
  const data = new Uint8Array(width * height * 4).fill(215);
  files.forEach((fila, j) =>
    [...fila].forEach((lletra, i) => {
      if (lletra === ".") return;
      const cx = 70 + i * pas * Math.cos(gir) - j * pas * Math.sin(gir);
      const cy = 50 + i * pas * Math.sin(gir) + j * pas * Math.cos(gir);
      for (let y = Math.floor(cy - 11); y <= cy + 11; y++)
        for (let x = Math.floor(cx - 11); x <= cx + 11; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= 11) data.set(d < 3 ? [250, 250, 250] : RGB[lletra]!, (y * width + x) * 4);
        }
    }),
  );
  return { width, height, data };
}

const FILES = ["FGTVDLFG", "TVDLFGTV", "DL.GTVDL", "FGTVDLFG", "TVDLF.TV", "DLFGTVDL", "GGTVDLFF", "VTDLFGTV", "DLFGT.DL", "FGTVDLFG"];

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
