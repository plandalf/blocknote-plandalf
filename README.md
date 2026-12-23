# Plandalf for BlockNote

Setup guide with screenshots: https://plandalf.com/docs/frameworks/blocknote

Add a Buy button, inline Checkout or Deadline timer. Sellers need a Plandalf account. Free for your first $2k in sales.

    npm install https://github.com/plandalf/blocknote-plandalf/releases/download/v1.0.0/blocknote-plandalf-1.0.0.tgz

Use matching @blocknote/core, @blocknote/react and @blocknote/server-util 0.59.x. Only MPL-2.0 BlockNote packages are used. No XL packages are needed.

```js
import { BlockNoteEditor, filterSuggestionItems, getDefaultSlashMenuItems } from '@blocknote/core'
import { createSchema, slashItems } from 'blocknote-plandalf'
const editor = BlockNoteEditor.create({schema:createSchema()})
editor.mount(document.querySelector('article'))
const getItems = async query => filterSuggestionItems(
  [...getDefaultSlashMenuItems(editor), ...slashItems(editor)], query)
```

Wire getItems to your slash menu. In React pass the schema to useCreateBlockNote, turn off the built-in slash menu and use SuggestionMenuController with triggerCharacter="/" and getItems. See https://www.blocknotejs.org/docs/features/custom-schemas/custom-blocks. Choose Plandalf, click the placeholder, enter a Checkout link or timer slug and click Apply. Save editor.document as JSON. Keep children when replacing plandalf-buy, plandalf-inline and plandalf-timer with paragraphs before uninstalling.

```js
import {render} from 'blocknote-plandalf/server'
const html = await render(savedBlocks,{host:'shop.plandalf.dev'},'course.json')
```

The converter receives (type, block) and returns a supported replacement block. The helper uses blocksToHTMLLossy and binds a shared DOM in Node. See https://www.blocknotejs.org/docs/features/server-processing.

## Publishing

Render the complete author document once per page. Never process visitor comments, pasted visitor HTML, search results or the finished template. Escape visitor text separately. A fourth argument can map unsupported blocks to supported blocks. Throw for any type you cannot handle. Include the source filename as argument three to locate invalid settings.

Use shopForm(options, preview, emptyFormElement, outputElement) from blocknote-plandalf/settings in your protected editor. The callback receives validated options and returns an HTML string for inspection. Save settings in your application with its own permissions and CSRF protection. The demo keeps changes in memory. Run npm test then ./sandbox.sh start and visit /editor. Use ./sandbox.sh stop afterwards.

Defaults are host admin.plandalf.dev, mode live and loadOnEveryPage false. Deadline timers need your shop’s own Plandalf subdomain. Add your site’s address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account. Without both the checkout is live even when you choose Test.

The visitor’s browser loads an async script from Plandalf at https://&lt;host&gt;/js/plandalf-sdk.js once on pages with elements, or everywhere if enabled. It can request Checkout and timer data. No server calls to Plandalf or API key are required. Keep other copies of the SDK off these pages. Use the same public HTML in the page document on phones and tablets. See https://plandalf.com/docs/help/troubleshooting#csp.

Before removal, migrate the saved blocks as described above. Remove the editor registration, imports and rendering call, run npm uninstall blocknote-plandalf, rebuild and purge cached pages.

Tested with BlockNote core, React and server-util 0.59.0 on Node 20.19.4, 22.16.0 and 24.15.0. MPL-2.0.
