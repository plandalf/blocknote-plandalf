import {
  createBlockSpec,
  BlockNoteSchema,
  defaultBlockSpecs,
  insertOrUpdateBlockForSlashMenu,
} from "@blocknote/core";
import { descriptions, defaults, fields, read, control } from "./shared.js";
export const kinds = Object.keys(fields);
function panel(kind, block, editor) {
  const dom = document.createElement("div");
  dom.className = "plandalf-block";
  dom.contentEditable = "false";
  dom.tabIndex = 0;
  const title = document.createElement("button");
  title.type = "button";
  title.textContent =
    descriptions[kind][0] +
    " · " +
    (block.props.link || block.props.timer || "Edit");
  dom.append(title);
  const box = document.createElement("div");
  dom.append(box);
  box.hidden = true;
  const controls = Object.entries(fields[kind]).map(([key, field]) =>
    control(box, key, field, block.props[key]),
  );
  const save = document.createElement("button"),
    error = document.createElement("output");
  save.type = "button";
  save.textContent = "Apply";
  box.append(save, error);
  // The editor must not see events from these fields. A keypress would replace the block.
  for (const type of [
    "keydown",
    "keypress",
    "keyup",
    "beforeinput",
    "input",
    "compositionstart",
    "compositionupdate",
    "compositionend",
    "paste",
    "copy",
    "cut",
    "drop",
    "dragstart",
    "mousedown",
    "click",
  ])
    box.addEventListener(type, (e) => e.stopPropagation());
  save.onclick = () => {
    const props = Object.fromEntries(controls.map((c) => [c.name, c.value]));
    try {
      read(kind, props);
      editor.updateBlock(block.id, { props });
      box.hidden = true;
    } catch (e) {
      error.textContent = e.message;
    }
  };
  dom.onmousedown = (e) => e.preventDefault();
  dom.onclick = (e) => {
    e.stopPropagation();
    dom.focus();
    box.hidden = !box.hidden;
  };
  dom.onfocus = () => (dom.style.outline = "2px solid teal");
  dom.onblur = () => (dom.style.outline = "");
  dom.onkeydown = (e) => {
    if (["Backspace", "Delete"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      editor.removeBlocks([block.id]);
    }
  };
  return { dom };
}
export function createSchema(emit) {
  const blockSpecs = { ...defaultBlockSpecs };
  for (const kind of kinds) {
    const type = "plandalf-" + kind;
    const propSchema = Object.fromEntries(
      Object.entries(defaults(kind)).map(([k, v]) => [k, { default: v }]),
    );
    blockSpecs[type] = createBlockSpec(
      { type, propSchema, content: "none" },
      {
        render: (block, editor) => panel(kind, block, editor),
        toExternalHTML(block, editor, context) {
          const doc = context?.document || document;
          const wrapper = doc.createElement("div");
          if (!emit) {
            wrapper.textContent = descriptions[kind][0];
            return { dom: wrapper };
          }
          wrapper.innerHTML = emit(kind, block.props);
          wrapper.setAttribute("data-pd-export", "");
          return { dom: wrapper };
        },
      },
    )();
  }
  return BlockNoteSchema.create({ blockSpecs });
}
export function slashItems(editor) {
  return kinds.map((kind) => ({
    title: descriptions[kind][0],
    subtext: descriptions[kind][1],
    aliases: ["plandalf", kind],
    group: "Other",
    onItemClick: () =>
      insertOrUpdateBlockForSlashMenu(editor, { type: "plandalf-" + kind }),
  }));
}
