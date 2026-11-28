import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: "es2022",
  external: ["react", "react-dom"],
  // "use client" is written onto the output by scripts/postbuild.mjs. A
  // `banner` here does not survive bundling — the bundler hoists and drops
  // module-level directives, and warns that it is doing so.
});
