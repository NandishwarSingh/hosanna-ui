// Resolves local @import statements into a single flat stylesheet.
//
// The library ships plain CSS, so there is no PostCSS/Tailwind step to depend
// on. Consumers get one file whose @import graph has already been flattened —
// nested @import at runtime would serialise network requests and break
// bundlers that only hoist top-level imports.
import { readFile, writeFile, mkdir, watch } from "node:fs/promises";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const srcDir = resolve(pkgRoot, "src");
const distDir = resolve(pkgRoot, "dist");

// Leading whitespace is allowed so an @import can sit INSIDE a rule block and
// splice in a declaration-only partial. That is how the light theme is defined
// once and applied to both `[data-theme="light"]` and the prefers-color-scheme
// fallback — two selectors, one source of truth, no drift.
const IMPORT_RE = /^([ \t]*)@import\s+["']([^"']+)["']\s*;[ \t]*$/gm;

const indentBy = (text, pad) =>
  pad ? text.replace(/^(?!$)/gm, pad) : text;

async function flatten(entry, stack = []) {
  const abs = resolve(entry);
  if (stack.includes(abs)) {
    throw new Error(
      `Circular @import: ${[...stack, abs].map((p) => relative(srcDir, p)).join(" -> ")}`,
    );
  }
  const nested = [...stack, abs];

  const source = await readFile(abs, "utf8");
  const base = dirname(abs);
  const chunks = [];
  let cursor = 0;

  for (const match of source.matchAll(IMPORT_RE)) {
    const [statement, indent, spec] = match;
    const at = match.index ?? 0;
    chunks.push(source.slice(cursor, at));
    cursor = at + statement.length;

    if (spec.startsWith(".") || spec.startsWith("/")) {
      // Re-indent the inlined file to the depth its @import sat at, so a
      // partial spliced inside a rule block still reads correctly in dist/.
      chunks.push(indentBy(await flatten(resolve(base, spec), nested), indent));
    } else {
      // Bare specifiers (url(), remote sheets) are left for the consumer's
      // bundler to deal with.
      chunks.push(statement);
    }
  }
  chunks.push(source.slice(cursor));

  const header = `/* ${relative(srcDir, abs)} */\n`;
  return header + chunks.join("").trim() + "\n\n";
}

async function build() {
  await mkdir(distDir, { recursive: true });

  const targets = [
    ["styles/index.css", "styles.css"],
    ["styles/tokens.entry.css", "tokens.css"],
  ];

  for (const [entry, out] of targets) {
    const css = await flatten(resolve(srcDir, entry));
    await writeFile(resolve(distDir, out), css, "utf8");
    const kb = (Buffer.byteLength(css) / 1024).toFixed(1);
    console.log(`CSS  dist/${out.padEnd(12)} ${kb} KB`);
  }
}

await build();

if (process.argv.includes("--watch")) {
  console.log("CSS  watching src/**/*.css");
  const watcher = watch(srcDir, { recursive: true });
  let queued = null;
  for await (const event of watcher) {
    if (!event.filename?.endsWith(".css")) continue;
    clearTimeout(queued);
    queued = setTimeout(() => build().catch(console.error), 40);
  }
}
