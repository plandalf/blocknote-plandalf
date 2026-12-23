import { BlockNoteEditor, filterSuggestionItems } from "@blocknote/core";
import { SuggestionMenu } from "@blocknote/core/extensions";
import { createSchema, slashItems } from "blocknote-plandalf";
import { shopForm } from "blocknote-plandalf/settings";
import { pages, settings } from "./pages.mjs";
import { publish } from "./shared.js";
const editor = BlockNoteEditor.create({
  schema: createSchema(),
  initialContent: [{ type: pages.buy.type, props: pages.buy.options }],
});
editor.mount(document.querySelector("article"));
const list = document.querySelector("#placed");
const menu = editor.getExtension(SuggestionMenu);
menu.addSuggestionMenu({ triggerCharacter: "/" });
function show(query) {
  list.replaceChildren();
  for (const item of filterSuggestionItems(slashItems(editor), query)) {
    const b = document.createElement("button");
    b.textContent = item.title;
    b.title = item.subtext;
    b.onmousedown = (e) => e.preventDefault();
    b.onclick = () => {
      if (menu.shown()) menu.clearQuery();
      item.onItemClick();
    };
    list.append(b);
  }
}
show("");
menu.store.subscribe(() => show(menu.store.state?.query || ""));
shopForm(settings, (opts) =>
  publish(opts, "course.json", (emit) =>
    editor.document
      .filter((b) => b.type.startsWith("plandalf-"))
      .map((b) => emit(b.type.slice(9), b.props))
      .join(""),
  ),
);
