import "./dom.mjs";
import "./checks.mjs";
import assert from "node:assert/strict";
import { BlockNoteEditor, filterSuggestionItems } from "@blocknote/core";
import { createSchema, slashItems } from "blocknote-plandalf";
import { render } from "blocknote-plandalf/server";
import { pages, settings } from "./pages.mjs";
const blocks = Object.values(pages)
  .filter(Boolean)
  .map((b) => ({ type: b.type, props: b.options }));
const editor = BlockNoteEditor.create({
  schema: createSchema(),
  initialContent: blocks,
});
editor.mount(document.querySelector("#editorjs"));
assert.equal(filterSuggestionItems(slashItems(editor), "plandalf").length, 3);
const props = {
  link: "https://test.com/course",
  label: "Go & buy",
  timer: "time",
  css: "custom",
  size: "wide",
  frame: "bottom",
  align: "center",
  mode: "live",
};
editor.updateBlock(editor.document[0].id, { props });
const saved = JSON.parse(JSON.stringify(editor.document));
assert.deepEqual(saved[0].props, props);
const html = await render(saved, settings);
assert(!html.includes("data-link="));
assert.match(html, /present="course"/);
assert.match(html, /Go &amp; buy/);
assert.match(html, /mount=/);
assert.match(html, /promo="spring"/);
assert.equal(html.split("plandalf-sdk").length, 2);
await assert.rejects(
  render([{ type: "plandalf-buy" }]),
  /page.json.*Checkout link/,
);
await assert.rejects(render([{ type: "custom" }]), /custom.*converter/);
assert.match(
  await render([{ type: "paragraph", content: "<button>" }]),
  /&lt;button/,
);
editor.unmount();
for (const key of ["Backspace", "Delete"]) {
  const solo = BlockNoteEditor.create({
    schema: createSchema(),
    initialContent: [blocks[0]],
  });
  solo.mount(document.querySelector("#editorjs"));
  const dom = document.querySelector(".plandalf-block");
  dom.click();
  assert(dom.style.outline);
  dom
    .querySelector("input")
    .dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  assert.equal(solo.document[0].type, "plandalf-buy");
  dom.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  assert(!solo.document.some((b) => b.type === "plandalf-buy"));
  solo.unmount();
}
console.log("BlockNote passed");
const menuEditor = BlockNoteEditor.create({ schema: createSchema() });
menuEditor.mount(document.querySelector("#editorjs"));
for (const item of slashItems(menuEditor)) item.onItemClick();
assert.equal(
  menuEditor.document.filter((b) => b.type.startsWith("plandalf-")).length,
  3,
);
menuEditor.unmount();
