import { JSDOM } from "jsdom";
import assert from "node:assert/strict";
const dom = await JSDOM.fromURL("http://127.0.0.1:19052/editor", {
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
  beforeParse(w) {
    Object.assign(w, {
      TextEncoder,
      TextDecoder,
      structuredClone,
      ResizeObserver: class {
        observe() {}
        disconnect() {}
        unobserve() {}
      },
      matchMedia: () => ({
        matches: false,
        addEventListener() {},
        removeEventListener() {},
      }),
    });
    w.Range.prototype.getBoundingClientRect = () => ({ top: 0, left: 0 });
    w.Range.prototype.getClientRects = () => [];
  },
});
const d = dom.window.document;
for (let i = 0; i < 80 && !d.querySelector("[name=link]"); i++)
  await new Promise((r) => setTimeout(r, 100));
const shop = d.querySelector("#shop"),
  result = d.querySelector("pre");
d.querySelector(".plandalf-block button").click();
assert(!d.querySelector("[name=link]").closest("div").hidden);
assert(d.querySelector("[name=link]"));
assert(!/&#039;|&amp;/.test(d.body.textContent));
assert(d.body.textContent.includes("Without both"));
shop.elements.host.value = "bad";
shop.requestSubmit();
assert.match(result.textContent, /Invalid Plandalf host/);
shop.elements.host.value = "school.plandalf.dev";
shop.elements.mode.value = "live";
shop.requestSubmit();
await new Promise((r) => setTimeout(r, 100));
assert.match(result.textContent, /school.plandalf.dev/);
assert.match(result.textContent, /mode="live"/);
console.log("HTTP editor and settings passed");
dom.window.close();
