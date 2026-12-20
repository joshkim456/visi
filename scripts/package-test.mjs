// Loads each built package by its own name, as an installing app does, and renders the components on a server.
// Checks the entry points, the files each package ships and that a server render needs no window.
// Usage: npm run build && node scripts/package-test.mjs
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createSSRApp, h } from "vue";
import { renderToString as renderVue } from "vue/server-renderer";

let failed = 0;
const check = (what, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail === "" ? "" : `: ${detail}`}`);
};
const root = new URL("..", import.meta.url);
const wanted = ["Visi", "useVisi", "createVisi", "expressTool", "FEELING_NAMES", "ACTIVITY_NAMES", "ACCENT_NAMES", "FIGURE_NAMES", "HEAD_NAMES", "BODY_NAMES"];

function checkExports(name, entry) {
  const missing = wanted.filter((key) => !(key in entry));
  const extra = Object.keys(entry).filter((key) => !wanted.includes(key));
  check(`${name} loads by name and exports these ten names and no others`, missing.length === 0 && extra.length === 0, missing.length || extra.length ? `missing ${missing.join(", ") || "none"}, extra ${extra.join(", ") || "none"}` : "");
}

// What `npm pack` would put in each tarball. Each package holds the core and its own framework's folder only.
function checkPack(framework, required) {
  const name = `visi-${framework}`;
  const [pack] = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: new URL(`packages/${framework}/`, root), encoding: "utf8" }));
  const paths = pack.files.map((file) => file.path);
  const own = new RegExp(`^dist\\/(core|${framework})\\/.+\\.(js|d\\.ts${framework === "svelte" ? "|svelte" : ""})$`);
  const stray = paths.filter((path) => !own.test(path) && !["package.json", "LICENSE", "README.md"].includes(path));
  check(`${name} holds its build, the readme and the package file`, stray.length === 0, stray.length ? `also ${stray.join(", ")}` : `${paths.length} files, ${Math.round(pack.unpackedSize / 1024)} kB unpacked`);
  const absent = [`dist/${framework}/index.js`, `dist/${framework}/index.d.ts`, "LICENSE", "README.md", ...required].filter((path) => !paths.includes(path));
  check(`${name} holds its entry point, types, licence and README`, absent.length === 0, absent.length ? `missing ${absent.join(", ")}` : "");
}

// ---- visi-react ----
const react = await import("visi-react");
checkExports("visi-react", react);
const first = readFileSync(new URL("packages/react/dist/react/visi.js", root), "utf8").split("\n")[0];
check("the React component's file starts with the client directive", first === '"use client";', first);
// A server has no window and no canvas. The render gives the empty canvas and the browser draws on it.
const store = react.createVisi({ figure: "visitor" });
store.feel("curious");
store.think();
check("the calls work with no window", store.state.activity === "thinking" && store.state.feeling !== null, store.state.activity);
const html = renderToString(createElement(react.Visi, { visi: store, framing: "face", target: { current: null } }));
check("the React component renders on a server", html.startsWith("<canvas") && html.includes('role="img"'), html.slice(0, 60));
check("React view settings stay off the canvas attributes", !html.includes("framing=") && !html.includes("target="));
checkPack("react", []);

// ---- visi-vue ----
const vue = await import("visi-vue");
checkExports("visi-vue", vue);
const vueHtml = await renderVue(createSSRApp({ render: () => h(vue.Visi, { visi: vue.createVisi({ figure: "visitor" }), framing: "face", target: { x: 0.2, y: 0 }, class: "face" }) }));
check("the Vue component renders on a server", vueHtml.startsWith("<canvas") && vueHtml.includes('role="img"') && vueHtml.includes('class="face"'), vueHtml.slice(0, 80));
check("Vue view settings stay off the canvas attributes", !vueHtml.includes("framing=") && !vueHtml.includes("target="));
checkPack("vue", []);

// ---- visi-svelte ----
// Node can't load a .svelte file, so this checks the files: the installing app's Svelte compiler builds the component.
checkPack("svelte", ["dist/svelte/Visi.svelte", "dist/svelte/Visi.svelte.d.ts"]);
const component = readFileSync(new URL("packages/svelte/dist/svelte/Visi.svelte", root), "utf8");
check("the Svelte component imports the built .js files", !/from\s+["']\.{1,2}\/[^"']+\.ts["']/.test(component));
const svelteEntry = readFileSync(new URL("packages/svelte/dist/svelte/index.js", root), "utf8");
check("the Svelte entry exports the component", svelteEntry.includes('from "./Visi.svelte"'));

// Images need to resolve when the README is viewed outside the repository, such as on npm.
const readme = readFileSync(new URL("README.md", root), "utf8");
const images = [...readme.matchAll(/<img src="([^"]+)"/g)].map((match) => match[1]);
const prefix = "https://raw.githubusercontent.com/joshkim456/visi/main/";
check("every README image has a public URL and a corresponding file", images.length > 0 && images.every((src) =>
  src.startsWith(prefix) && readFileSync(new URL(src.slice(prefix.length), root)).length > 0), images.length);

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
