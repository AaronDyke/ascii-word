import { describe, it, expect } from 'vitest';
import { loadAsciidoc, convertBlocks } from './index.js';
import { parseInline } from './inline.js';
import Asciidoctor from 'asciidoctor';
import type { AbstractBlock } from './types.js';

const asciidoctor = Asciidoctor();

function load(src: string): AbstractBlock {
	return asciidoctor.load(src) as unknown as AbstractBlock;
}

// ── inline parser ────────────────────────────────────────────────────────────

describe('parseInline', () => {
	it('returns plain text node', () => {
		expect(parseInline('hello')).toEqual([{ type: 'text', text: 'hello' }]);
	});

	it('handles **strong**', () => {
		const result = parseInline('**bold**');
		expect(result).toEqual([{ type: 'text', text: 'bold', marks: [{ type: 'bold' }] }]);
	});

	it('handles _italic_', () => {
		const result = parseInline('_italic_');
		expect(result).toEqual([{ type: 'text', text: 'italic', marks: [{ type: 'italic' }] }]);
	});

	it('handles mixed inline', () => {
		const result = parseInline('Hello **world** and _there_');
		expect(result.length).toBe(4);
		expect(result[0]).toEqual({ type: 'text', text: 'Hello ' });
		expect(result[1]).toEqual({ type: 'text', text: 'world', marks: [{ type: 'bold' }] });
		expect(result[2]).toEqual({ type: 'text', text: ' and ' });
		expect(result[3]).toEqual({ type: 'text', text: 'there', marks: [{ type: 'italic' }] });
	});

	it('returns empty array for empty string', () => {
		expect(parseInline('')).toEqual([]);
	});
});

// ── heading handler ─────────────────────────────────────────────────────────

describe('heading handler (via loadAsciidoc)', () => {
	it('converts h1 section', () => {
		const result = loadAsciidoc('= Title\n\n== My Section\n\ntext');
		const heading = result.content![0];
		expect(heading.type).toBe('heading');
		expect(heading.attrs!.level).toBe(2);
		expect(heading.content![0].text).toBe('My Section');
	});

	it('converts multiple heading levels', () => {
		const src = '= Doc\n\n== H2\n\n=== H3\n\nParagraph.';
		const result = loadAsciidoc(src);
		const [h2, h3] = result.content!;
		expect(h2.attrs!.level).toBe(2);
		expect(h3.attrs!.level).toBe(3);
	});
});

// ── paragraph handler ───────────────────────────────────────────────────────

describe('paragraph handler', () => {
	it('converts a plain paragraph', () => {
		const result = loadAsciidoc('= Doc\n\nHello world.');
		const para = result.content![0];
		expect(para.type).toBe('paragraph');
		expect(para.content![0].text).toBe('Hello world.');
	});

	it('converts bold text in paragraph', () => {
		const result = loadAsciidoc('= Doc\n\n**bold** text');
		const para = result.content![0];
		expect(para.content![0].marks).toEqual([{ type: 'bold' }]);
	});
});

// ── list handler ─────────────────────────────────────────────────────────────

describe('list handler', () => {
	it('converts unordered list', () => {
		const result = loadAsciidoc('= Doc\n\n* Alpha\n* Beta\n* Gamma');
		const list = result.content![0];
		expect(list.type).toBe('bulletList');
		expect(list.content!.length).toBe(3);
		expect(list.content![0].content![0].content![0].text).toBe('Alpha');
	});

	it('converts ordered list', () => {
		const result = loadAsciidoc('= Doc\n\n. Step 1\n. Step 2');
		const list = result.content![0];
		expect(list.type).toBe('orderedList');
		expect(list.content!.length).toBe(2);
	});

	it('handles nested unordered list', () => {
		const result = loadAsciidoc('= Doc\n\n* Item\n** Nested');
		const list = result.content![0];
		expect(list.type).toBe('bulletList');
		const firstItem = list.content![0];
		// First item has paragraph + nested bulletList
		const nestedList = firstItem.content!.find((n) => n.type === 'bulletList');
		expect(nestedList).toBeDefined();
	});
});

// ── table handler ────────────────────────────────────────────────────────────

describe('table handler', () => {
	it('converts a basic table with header row', () => {
		const src = '= Doc\n\n|===\n|Name |Role\n\n|Alice |Engineer\n|Bob |Designer\n|===';
		const result = loadAsciidoc(src);
		const table = result.content![0];
		expect(table.type).toBe('table');
		// header row + 2 body rows
		expect(table.content!.length).toBe(3);
		const headerRow = table.content![0];
		expect(headerRow.content![0].type).toBe('tableHeader');
		expect(headerRow.content![0].content![0].content![0].text).toBe('Name');
	});

	it('converts body cells as tableCell', () => {
		const src = '= Doc\n\n|===\n|H1\n\n|cell\n|===';
		const result = loadAsciidoc(src);
		const table = result.content![0];
		const bodyRow = table.content![1];
		expect(bodyRow.content![0].type).toBe('tableCell');
	});
});
