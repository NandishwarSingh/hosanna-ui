// Prepends the "use client" directive to the built bundles.
//
// Every component in this library uses state, refs or effects, so the whole
// bundle is client-side. Without the directive, importing it from a React
// Server Component (the default in the Next.js App Router) fails at build time
// with "useState only works in a Client Component".
//
// This is a post-build step rather than a bundler `banner` because esbuild and
// rollup both treat module-level directives as statements to be hoisted or
// dropped during bundling — tsup emits a warning saying exactly that, and the
// directive does not survive into the output. Writing it after the bundle is
// the only placement that reliably sticks.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const distDir = resolve(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const DIRECTIVE = '"use client";';

for (const file of ["index.js", "index.cjs"]) {
  const path = resolve(distDir, file);
  const source = await readFile(path, "utf8");

  if (source.startsWith(DIRECTIVE) || source.startsWith("'use client'")) {
    console.log(`RSC  dist/${file.padEnd(12)} already directed`);
    continue;
  }

  // The CJS bundle opens with 'use strict'; the directive must come before it,
  // since a directive prologue only counts while it is the leading expression.
  await writeFile(path, `${DIRECTIVE}\n${source}`, "utf8");
  console.log(`RSC  dist/${file.padEnd(12)} "use client" added`);
}
