# Completed Work

## Phase 1 — Project Scaffold & Foundation

Initialized a SvelteKit project with TypeScript using `npx sv create`. Installed:
- `@tiptap/core`, `@tiptap/pm`, `@tiptap/starter-kit` — visual editor
- `@tiptap/extension-table` — table support (TipTap 3 exports all table types from one package)
- `asciidoctor` — AsciiDoc parsing
- `vitest`, `@vitest/ui` — unit testing

Created folder structure:
```
src/lib/editor/       # TipTap setup
src/lib/converter/    # AsciiDoc ↔ TipTap pipeline
src/lib/config/       # Style config
```

Set up `vite.config.ts` with `defineConfig` from `vitest/config` (required to avoid TypeScript errors). Created `src/lib/editor/setup.ts` with `createEditor()` and a basic editor page showing headings, lists, and tables.

---

## Phase 2 — Style Config System

Defined `StyleConfig` interface in `src/lib/config/types.ts`:
- `listMarkerStyle`: `'asterisk' | 'dash' | 'dot'`
- `headingStyle`: `'equals-prefix' | 'equals-wrap'`
- `indentationUnit`: number of spaces
- `tableHeader`: boolean

Implemented `parseStyleConfig()` and `serializeStyleConfig()` in `src/lib/config/styleConfig.ts`. Config is stored as AsciiDoc document attributes (`:list-style: asterisk`, etc.) in the file header and parsed back on load.

**Tests:** 9 passing in `styleConfig.test.ts`.

---

## Phase 3 — AsciiDoc → TipTap Converter (Load Path)

Built `src/lib/converter/load/` with a handler registry pattern:

- `index.ts` — orchestrator uses `asciidoctor.load()`, walks AST, dispatches to handlers. Sections are flattened: each section becomes `[heading, ...body]` at the doc level (TipTap has no section wrapper node).
- `handlers/heading.ts` — maps asciidoctor section levels (1-based) to TipTap heading levels using `level + 1`
- `handlers/paragraph.ts` — passes source through inline parser
- `handlers/list.ts` — handles `ulist`/`olist` recursively for nested lists
- `handlers/table.ts` — maps `rows.head` → `tableHeader` cells, `rows.body` → `tableCell` cells
- `inline.ts` — tokenizer for `**bold**`, `*bold*`, `__italic__`, `_italic_` → TipTap text+marks

**Tests:** 14 passing in `load.test.ts`.

---

## Phase 4 — TipTap → AsciiDoc Converter (Save Path)

Built `src/lib/converter/save/` mirroring Phase 3:

- `index.ts` — orchestrator joins serialized nodes with `\n\n`; prepends `= Title\n{attributes}\n\n` header
- `handlers/heading.ts` — outputs `== Heading` (equals-prefix) or `== Heading ==` (equals-wrap)
- `handlers/paragraph.ts` — passes content through inline serializer
- `handlers/list.ts` — outputs `* item` / `. item` respecting `listMarkerStyle` and depth
- `handlers/table.ts` — outputs `|===\n|col1 |col2\n\n|cell1 |cell2\n|===`
- `inline.ts` — converts TipTap text+marks back to AsciiDoc inline markup

Key bug fixed: `saveAsciidoc` must write `\n\n` (two newlines) between the attribute block and the document body; a single `\n` causes asciidoctor to skip sections on reload.

**Tests:** 14 passing in `save.test.ts` (includes round-trip tests).

---

## Phase 5 — Word-Like UI Shell

Built the editor UI in `src/routes/+page.svelte`:

- **Title bar** — blue bar with editable document title (white text input)
- **Toolbar** (`src/lib/editor/Toolbar.svelte`) — heading level dropdown, Bold/Italic/Underline buttons, bullet/numbered list buttons, insert table button; buttons highlight when cursor is in the matching format
- **Editor canvas** — white A4-sized page on grey background, Times New Roman 12pt, proper margins
- **Status bar** (`src/lib/editor/StatusBar.svelte`) — live word count and save status

Fixed TypeScript: `Level` type is exported from `@tiptap/extension-heading`, not `@tiptap/core`.

---

## Phase 6 — File Management

Built server routes:
- `src/routes/api/files/+server.ts` — `GET` lists `.adoc` files from `documents/`; `POST` saves a file with sanitized filename
- `src/routes/api/files/[name]/+server.ts` — `GET` returns raw AsciiDoc for a named file (blocks path traversal)

Wired into the editor page:
- **Open button** — fetches file list, shows modal picker, loads selected file through `loadAsciidoc()` and `parseStyleConfig()`
- **Save button** — serializes via `saveAsciidoc()`, POSTs to API
- **Auto-save** — debounced 2 seconds after last keystroke when a file is open; save status updates in real time

Added `@types/node` and `"types": ["node"]` in `tsconfig.json` for Node.js built-ins in server routes.

---

## Phase 7 — Developer Split View

Added `src/lib/editor/SourcePane.svelte` — a read-only dark-themed pane showing raw AsciiDoc source.

Added **Source toggle button** to the title bar. When enabled:
- Workspace switches to a horizontal split layout
- Source pane updates in real time on every editor change via the TipTap `update` event
- Button highlights when split view is active

Total: **37 unit tests passing**, **0 TypeScript errors**, **0 warnings**.
