# AsciiDoc Visual Editor — Claude Code Implementation Plan

## Project Overview

A SvelteKit-based visual word processor that lets business users edit documents
in a familiar Word-like interface while storing files natively as AsciiDoc. 
Developers can work directly in the AsciiDoc source. The architecture is 
modular and extensible so new features can be added without refactoring.

---

## Phase 1 — Project Scaffold & Foundation

**Goal:** Get a working SvelteKit app with TipTap wired up.

### Tasks
- Initialize SvelteKit project with TypeScript
- Install and configure TipTap with Svelte bindings
- Install `asciidoctor` npm package (`npm i asciidoctor`)
- Set up project folder structure:
  ```
  src/
    lib/
      editor/        # TipTap config and extensions
      converter/     # AsciiDoc ↔ TipTap transformation pipeline
      config/        # Style config types and defaults
    routes/          # SvelteKit pages
  ```
- Create a basic editor page with a TipTap instance rendering in the browser
- Verify TipTap renders headings, paragraphs, lists, and tables out of the box

### Deliverable
A running SvelteKit app with a blank TipTap editor on screen.

---

## Phase 2 — Style Config System

**Goal:** Define a configurable, document-level style system before writing
any conversion code.

### Tasks
- Define a `StyleConfig` TypeScript interface covering:
  - List marker style (`asterisk` | `dash` | `dot`)
  - Heading style (`equals-prefix` | `equals-wrap`)
  - Indentation unit (number of spaces)
  - Table style preferences
- Define sensible defaults in `config/defaults.ts`
- Support storing style config as AsciiDoc document attributes at the top of
  each file (e.g. `:list-style: asterisk`)
- Write a parser that reads those attributes from the AsciiDoc header and
  returns a `StyleConfig` object
- Write a serializer that writes the config back into the document header on save

### Deliverable
A `StyleConfig` object that can be read from and written to an AsciiDoc file.

---

## Phase 3 — AsciiDoc → TipTap Converter (Load Path)

**Goal:** Parse an AsciiDoc file and render it in the TipTap editor.

### Design Pattern
Use a **registry of handlers** — one per feature type. Each handler knows
how to convert one AsciiDoc AST node type into a TipTap JSON node. New
features are added by registering a new handler, not modifying existing ones.

```
converter/
  load/
    index.ts         # Orchestrator — walks AST, delegates to handlers
    handlers/
      heading.ts
      paragraph.ts
      list.ts
      table.ts
```

### Tasks
- Use `asciidoctor.load()` to parse an AsciiDoc string into an AST
- Build the handler registry and orchestrator
- Implement handlers for Phase 1 features:
  - `heading.ts` — maps section titles to TipTap heading nodes (levels 1–6)
  - `paragraph.ts` — maps paragraph blocks to TipTap paragraph nodes
  - `list.ts` — maps ordered and unordered lists to TipTap list nodes
  - `table.ts` — maps basic tables to TipTap table nodes
- Write unit tests for each handler with sample AsciiDoc input

### Deliverable
Load an `.adoc` file and see it rendered correctly in the TipTap editor.

---

## Phase 4 — TipTap → AsciiDoc Converter (Save Path)

**Goal:** Serialize the TipTap editor state back to clean AsciiDoc on save.

### Design Pattern
Mirror Phase 3 — a registry of serializer handlers, one per TipTap node type,
each reading from the `StyleConfig` to produce consistently formatted output.

```
converter/
  save/
    index.ts         # Orchestrator — walks TipTap JSON, delegates to handlers
    handlers/
      heading.ts
      paragraph.ts
      list.ts
      table.ts
```

### Tasks
- Build the save orchestrator that walks TipTap's JSON document model
- Implement serializer handlers for each feature:
  - `heading.ts` — outputs heading syntax based on style config
  - `paragraph.ts` — outputs plain paragraph text
  - `list.ts` — outputs list markers based on style config
  - `table.ts` — outputs AsciiDoc table syntax
- Prepend the StyleConfig as document attributes at the top of the file
- Write round-trip tests: load AsciiDoc → edit nothing → save → compare output

### Deliverable
Save button writes a valid, consistently formatted `.adoc` file to disk.

---

## Phase 5 — Word-Like UI Shell

**Goal:** Make the editor look and feel familiar to Microsoft Word users.

### Tasks
- Build a toolbar component mimicking Word's ribbon style:
  - Heading level selector (dropdown)
  - Bold, Italic, Underline buttons
  - Bullet list and numbered list buttons
  - Insert table button
- Style the editor canvas to look like a document page (white page on grey
  background, proper margins, readable typography)
- Add a document title field at the top
- Add a status bar at the bottom (word count, save status)
- Make toolbar buttons reflect active formatting state (highlight when cursor
  is in a heading, list, etc.)
- Keep the UI clean and approachable — no raw AsciiDoc syntax visible to
  business users anywhere

### Deliverable
An editor that a Word user would feel comfortable opening without any training.

---

## Phase 6 — File Management

**Goal:** Open and save `.adoc` files from the filesystem.

### Tasks
- Build a SvelteKit server route to read `.adoc` files from a configured
  directory
- Build a save endpoint that writes the serialized AsciiDoc back to disk
- Add an "Open File" picker in the UI
- Add auto-save on a debounce (e.g. save 2 seconds after last keystroke)
- Show save status in the status bar ("Saved", "Unsaved changes...")
- Handle file not found and parse errors gracefully with user-friendly messages

### Deliverable
Users can open, edit, and save real `.adoc` files through the browser UI.

---

## Phase 7 — Developer View (Optional / Stretch)

**Goal:** Let developers see and edit the raw AsciiDoc source alongside the
visual editor.

### Tasks
- Add a split-pane mode: visual editor on left, raw AsciiDoc source on right
- Source pane is read-only by default (developers edit files directly in their
  IDE) but could be made editable in a future phase
- Source pane updates in real time as the visual editor changes
- Add a toggle button to switch between single-pane and split-pane views

### Deliverable
Business users and developers can look at the same document simultaneously
in the same browser tab.

---

## Extension Points to Build In From Day One

These don't need to be implemented early but the architecture should
accommodate them without refactoring:

- New AsciiDoc features (bold, italic, links, images, code blocks,
  admonitions, cross-references) added as new handler pairs
- Additional style config options added to the `StyleConfig` interface
- Custom TipTap extensions for AsciiDoc-specific constructs
- Collaborative editing (e.g. via Yjs + TipTap's collaboration extension)
- Export to PDF or HTML via Asciidoctor.js converters
- Per-project style config files (override document-level defaults)

---

## Suggested Implementation Order for Claude Code

1. Phase 1 — scaffold and verify TipTap works in SvelteKit
2. Phase 2 — style config system (needed before any conversion code)
3. Phase 3 — load path (AsciiDoc → TipTap) for headings and paragraphs only
4. Phase 4 — save path (TipTap → AsciiDoc) for same features, run round-trip tests
5. Repeat phases 3+4 for lists, then tables
6. Phase 5 — UI shell
7. Phase 6 — file management
8. Phase 7 — developer split view (if desired)

---

## Key Libraries

| Purpose | Package |
|---|---|
| Framework | SvelteKit |
| Visual editor | TipTap (`@tiptap/core`, `@tiptap/pm`) |
| AsciiDoc parsing | `asciidoctor` (npm) |
| Testing | Vitest |
| Styling | Tailwind CSS |
