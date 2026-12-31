import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/italiana/latin-400.css";
import "@fontsource-variable/instrument-sans/index.css";
import "./globals.css";
import { DefinicioGemma } from "@/components/Gemma";

export const metadata: Metadata = {
  title: "Brilli el propòsit",
  description:
    "Digues què vols fer el 2027 i et direm on t’has de posar el brilli, de quin color i per què.",
};
export const viewport: Viewport = { themeColor: "#f7f7fa" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ca">
      <body>
        <DefinicioGemma />
        {children}
      </body>
    </html>
  );
}
