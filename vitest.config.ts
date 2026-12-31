import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": new URL("./src", import.meta.url).pathname } },
  test: {
    environment: "jsdom",
    setupFiles: ["test/prepara.ts"],
    include: ["test/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/lib/hanzi.ts", "src/app/layout.tsx"],
      reporter: ["text", "text-summary"],
      thresholds: { lines: 90, statements: 90, functions: 85, branches: 80 },
    },
  },
});
