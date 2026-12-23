import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { buildSync } from "esbuild";
import { settings, pages } from "./pages.mjs";
const installed = existsSync("node_modules/blocknote-plandalf");
const plugin = installed ? await import("blocknote-plandalf/server") : null;
function visitor(blocks, file) {
  return plugin.render(
    blocks.map((item) => ({ type: item.type, props: item.options })),
    settings,
    file,
  );
}
const files = new Map();
for (const [key, item] of Object.entries(pages)) {
  const blocks = item ? [item] : [];
  files.set(
    "/" + key,
    "<p>Photography course · $249</p>" +
      (plugin ? await visitor(blocks, "pages.mjs /" + key) : ""),
  );
}
files.set(
  "/comment",
  "<p>&lt;button data-plandalf-present=&quot;comment&quot;&gt;</p>",
);
if (installed) {
  files.set(
    "/editor",
    '<style>.ProseMirror-selectednode{outline:2px solid teal}.plandalf-block{cursor:pointer;padding:1em}body{max-width:36em;margin:2em auto;padding:1em;font:16px/1.5 system-ui}button{font:inherit;padding:.5em}pre{white-space:pre-wrap;overflow-wrap:anywhere}article{padding:1em;background:#edf6f6;margin:1em 0}small{color:#526264}button{margin:.25em}</style><form id="shop"></form><pre></pre><article></article><div id="placed"></div><output></output><script src="/editor.js"></script>',
  );
  files.set(
    "/editor.js",
    buildSync({ entryPoints: ["form.mjs"], bundle: true, write: false })
      .outputFiles[0].text,
  );
}
createServer((req, res) => {
  const js = req.url === "/editor.js";
  res.writeHead(files.has(req.url) ? 200 : 404, {
    "Content-Type": js ? "application/javascript" : "text/html;charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(
    (js
      ? ""
      : '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><h1>Aperture School</h1>') +
      (files.get(req.url) || "Missing"),
  );
}).listen(19052, "127.0.0.1");
