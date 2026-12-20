// Builds one package into packages/<name>/dist: the shared core plus that framework's component.
// Also copies the README and licence in, so npm shows them on the package page.
// Usage: node scripts/build-package.mjs react|svelte|vue (each package's `npm run build` calls this)
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const name = process.argv[2];
if (!["react", "svelte", "vue"].includes(name)) throw new Error(`usage: build-package.mjs react|svelte|vue, got ${name}`);

const root = new URL("../", import.meta.url);
const pkg = new URL(`packages/${name}/`, root);
const dist = new URL("dist/", pkg);

rmSync(dist, { recursive: true, force: true });
const tsc = createRequire(import.meta.url).resolve("typescript/bin/tsc");
execFileSync(process.execPath, [tsc, "-p", fileURLToPath(new URL("tsconfig.build.json", pkg))], { stdio: "inherit" });

// Svelte components ship as source: the installing app compiles them. Point their .ts imports at the built .js files.
if (name === "svelte") {
  const from = new URL("src/svelte/", root);
  const to = new URL("svelte/", dist);
  mkdirSync(to, { recursive: true });
  for (const file of readdirSync(from).filter((f) => f.endsWith(".svelte") || f.endsWith(".svelte.d.ts"))) {
    const source = readFileSync(new URL(file, from), "utf8");
    writeFileSync(new URL(file, to), source.replace(/(from\s+["'])(\.{1,2}\/[^"']+)\.ts(["'])/g, "$1$2.js$3"));
  }
}

for (const file of ["README.md", "LICENSE"]) copyFileSync(new URL(file, root), new URL(file, pkg));
console.log(`built packages/${name}`);
