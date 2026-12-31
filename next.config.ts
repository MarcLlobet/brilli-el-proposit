import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  // A GitHub Pages el web viu a /brilli-el-proposit; en local, a l'arrel.
  basePath: process.env.BASE_PATH ?? "",
};

export default config;
