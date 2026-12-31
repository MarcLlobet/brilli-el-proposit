import type { Imatge } from "../../src/lib/detecta.ts";

const RGB: Record<string, [number, number, number]> = {
  F: [205, 40, 120],
  G: [70, 160, 40],
  T: [20, 135, 165],
  V: [175, 30, 40],
  D: [205, 150, 30],
  L: [125, 70, 160],
};

export const FILES = [
  "FGTVDLFG",
  "TVDLFGTV",
  "DL.GTVDL",
  "FGTVDLFG",
  "TVDLF.TV",
  "DLFGTVDL",
  "GGTVDLFF",
  "VTDLFGTV",
  "DLFGT.DL",
  "FGTVDLFG",
];

/** Una foto de mentida d’una làmina, inclinada, amb un punt de llum a cada brilli. */
export function dibuixa(files: string[], gir = 0): Imatge {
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
