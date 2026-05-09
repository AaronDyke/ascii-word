# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Production build
npm run preview      # Preview production build
npm run check        # TypeScript + Svelte type checking
npm test             # Run unit tests (Vitest)
npm run test:watch   # Run tests in watch mode
```

Run a single test file:
```bash
npx vitest run src/lib/converter/load/load.test.ts
```

## Architecture

This is a SvelteKit app that provides a Word-like visual editor backed by AsciiDoc file storage.

### Data flow

```
AsciiDoc file → loadAsciidoc() → TipTap JSONContent → Editor UI
Editor UI → TipTap JSONContent → saveAsciidoc() → AsciiDoc file
```

### Converter pipeline (`src/lib/converter/`)

**Load path** (`converter/load/`) — AsciiDoc → TipTap JSON:
- `index.ts` — orchestrator: calls `asciidoctor.load()`, walks AST blocks, dispatches to handlers
- `handlers/` — one file per block type (`heading`, `paragraph`, `list`, `table`)
- `inline.ts` — tokenizes AsciiDoc inline markup (`**bold**`, `_italic_`) into TipTap text+marks
- `types.ts` — minimal structural typing for the asciidoctor.js AST

Section level mapping: asciidoctor `getLevel()` returns 1 for `==`, 2 for `===`, etc. TipTap heading level = `asciidocLevel + 1`.

**Save path** (`converter/save/`) — TipTap JSON → AsciiDoc:
- `index.ts` — orchestrator: walks `doc.content`, dispatches to serializers; prepends StyleConfig header
- `handlers/` — one file per node type, mirrors the load handlers
- `inline.ts` — converts TipTap text+marks back to AsciiDoc inline syntax

**Adding a new block type:** add a handler file in both `load/handlers/` and `save/handlers/`, then register it in the respective `index.ts` `HANDLERS`/`SERIALIZERS` map.

### Style config (`src/lib/config/`)

`StyleConfig` holds document-level formatting preferences (list marker style, heading style, indent unit, table header flag). It is stored as AsciiDoc document attributes at the top of each `.adoc` file and round-trips through `parseStyleConfig` / `serializeStyleConfig`.

### Editor setup (`src/lib/editor/`)

- `setup.ts` — creates a TipTap `Editor` instance with StarterKit + Table extensions
- `Toolbar.svelte` — formatting toolbar; reflects active state from the editor
- `StatusBar.svelte` — word count + save status
- `SourcePane.svelte` — read-only AsciiDoc source pane for split view

### File API (`src/routes/api/files/`)

- `+server.ts` — `GET` lists `.adoc` files; `POST` saves a file (body: `{ name, content }`)
- `[name]/+server.ts` — `GET` returns raw AsciiDoc content for a single file

Documents are stored in a `documents/` directory at the project root (created automatically).

### Key asciidoctor.js API

- `asciidoctor.load(source)` → document block
- Block methods: `getContext()`, `getTitle()`, `getLevel()`, `getSource()`, `getText()`, `getBlocks()`
- Table: `block.getRows()` → `{ head: Cell[][], body: Cell[][], foot: Cell[][] }`
