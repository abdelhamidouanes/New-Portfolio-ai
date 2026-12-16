// Builds a standalone, path-independent preview of the site into preview-dist/:
// index.html + app.js + app.css + fonts/, all referenced by relative URLs, so it
// can be opened from any folder or host (unlike the Next.js export, whose
// runtime expects to be served from the domain root).
import { build, transform } from "esbuild";
import { copyFile, readFile, rm, writeFile } from "node:fs/promises";

const outdir = "preview-dist";

await rm(outdir, { recursive: true, force: true });

await build({
  entryPoints: { app: "preview/entry.tsx" },
  outdir,
  bundle: true,
  // Identifiers stay unminified: minified CSS-module names are one or two
  // letters ("p", "P"), which collide when a host renders the page in quirks
  // mode, where class selectors are case-insensitive.
  minifyWhitespace: true,
  minifySyntax: true,
  format: "iife",
  target: ["es2020", "safari15"],
  jsx: "automatic",
  tsconfig: "tsconfig.json",
  assetNames: "fonts/[name]-[hash]",
  loader: { ".woff2": "file", ".woff": "file" },
  define: { "process.env.NODE_ENV": '"production"' },
  logOverride: { "module-level-directive": "silent" },
  logLevel: "info",
});

// Second pass: minify the JS fully. CSS-module names are plain strings in the
// bundle, so they keep matching app.css.
const target = ["es2020", "safari15"];
const js = await readFile(`${outdir}/app.js`, "utf8");
const { code } = await transform(js, { minify: true, target });
await writeFile(`${outdir}/app.js`, code);

await copyFile("preview/index.html", `${outdir}/index.html`);
console.log(`Preview ready in ${outdir}/`);
