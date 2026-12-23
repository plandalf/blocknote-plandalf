import { ServerBlockNoteEditor } from "@blocknote/server-util";
import { defaultBlockSpecs } from "@blocknote/core";
import { JSDOM } from "jsdom";
import { createSchema, kinds } from "./index.js";
import { element, settings, unknown } from "./shared.js";
const doc = globalThis.document || new JSDOM("<!doctype html>").window.document;
export async function render(
  blocks,
  options = {},
  file = "page.json",
  convert = unknown,
) {
  try {
    const shop = settings(options);
    let used = shop.loadOnEveryPage;
    const schema = createSchema((kind, props) => element(kind, props, options));
    function prepare(block) {
      const kind = block.type?.slice(9);
      if (block.type?.startsWith("plandalf-") && kinds.includes(kind)) {
        element(kind, block.props, options);
        used = true;
      } else if (!Object.hasOwn(defaultBlockSpecs, block.type)) {
        const replacement = convert(block.type, block);
        if (!replacement || replacement.type === block.type)
          unknown(block.type);
        return prepare(replacement);
      }
      return { ...block, children: block.children?.map(prepare) || [] };
    }
    const ready = blocks.map(prepare);
    const editor = ServerBlockNoteEditor.create({ schema }, doc);
    const html = ready.length ? await editor.blocksToHTMLLossy(ready) : "";
    // BlockNote copies editor props (including pasted URLs) onto the export root.
    const template = doc.createElement("template");
    template.innerHTML = html;
    for (const wrapper of template.content.querySelectorAll(
      "[data-pd-export]",
    )) {
      wrapper.replaceWith(...wrapper.childNodes);
    }
    return (
      template.innerHTML +
      (used ? '<script async src="' + shop.src + '"></script>' : "")
    );
  } catch (e) {
    throw Error(file + " " + e.message, { cause: e });
  }
}
