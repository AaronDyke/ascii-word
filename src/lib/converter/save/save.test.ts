import { describe, it, expect } from 'vitest';
import { saveAsciidoc, convertNodes } from './index.js';
import { serializeInline } from './inline.js';
import { loadAsciidoc } from '../load/index.js';
import { DEFAULT_STYLE_CONFIG } from '../../config/defaults.js';
import { parseStyleConfig } from '../../config/styleConfig.js';

// ── inline serializer ─────────────────────────────────────────────────────────

describe('serializeInline', () => {
	it('outputs plain text unchanged', () => {
		expect(serializeInline([{ type: 'text', text: 'hello' }])).toBe('hello');
	});

	it('wraps bold in **', () => {
		expect(serializeInline([{ type: 'text', text: 'bold', marks: [{ type: 'bold' }] }])).toBe(
			'**bold**'
		);
	});

	it('wraps italic in _', () => {
		expect(serializeInline([{ type: 'text', text: 'em', marks: [{ type: 'italic' }] }])).toBe(
			'_em_'
		);
	});

	it('wraps bold+italic in **_ ... _**', () => {
		expect(
			serializeInline([
				{ type: 'text', text: 'both', marks: [{ type: 'bold' }, { type: 'italic' }] }
			])
		).toBe('**_both_**');
	});
});

// ── heading serializer ────────────────────────────────────────────────────────

describe('heading serializer', () => {
	it('serializes h2 as == Heading', () => {
		const doc = { type: 'doc', content: [{ type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'My Section' }] }] };
		const output = convertNodes(doc.content!, DEFAULT_STYLE_CONFIG);
		expect(output).toContain('== My Section');
	});

	it('uses equals-wrap style when configured', () => {
		const config = { ...DEFAULT_STYLE_CONFIG, headingStyle: 'equals-wrap' as const };
		const doc = { type: 'doc', content: [{ type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Wrap' }] }] };
		const output = convertNodes(doc.content!, config);
		expect(output).toContain('== Wrap ==');
	});
});

// ── list serializer ───────────────────────────────────────────────────────────

describe('list serializer', () => {
	it('serializes bullet list with * markers', () => {
		const doc = {
			type: 'doc',
			content: [{
				type: 'bulletList',
				content: [
					{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Alpha' }] }] },
					{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Beta' }] }] }
				]
			}]
		};
		const output = convertNodes(doc.content!, DEFAULT_STYLE_CONFIG);
		expect(output).toContain('* Alpha');
		expect(output).toContain('* Beta');
	});

	it('serializes ordered list with . markers', () => {
		const doc = {
			type: 'doc',
			content: [{
				type: 'orderedList',
				content: [
					{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Step 1' }] }] }
				]
			}]
		};
		const output = convertNodes(doc.content!, DEFAULT_STYLE_CONFIG);
		expect(output).toContain('. Step 1');
	});

	it('uses dash markers when config says dash', () => {
		const config = { ...DEFAULT_STYLE_CONFIG, listMarkerStyle: 'dash' as const };
		const doc = {
			type: 'doc',
			content: [{
				type: 'bulletList',
				content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Item' }] }] }]
			}]
		};
		const output = convertNodes(doc.content!, config);
		expect(output).toContain('- Item');
	});
});

// ── table serializer ──────────────────────────────────────────────────────────

describe('table serializer', () => {
	it('outputs AsciiDoc table syntax', () => {
		const doc = {
			type: 'doc',
			content: [{
				type: 'table',
				content: [
					{
						type: 'tableRow',
						content: [
							{ type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Name' }] }] },
							{ type: 'tableHeader', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Role' }] }] }
						]
					},
					{
						type: 'tableRow',
						content: [
							{ type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Alice' }] }] },
							{ type: 'tableCell', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Engineer' }] }] }
						]
					}
				]
			}]
		};
		const output = convertNodes(doc.content!, DEFAULT_STYLE_CONFIG);
		expect(output).toContain('|===');
		expect(output).toContain('|Name |Role');
		expect(output).toContain('|Alice |Engineer');
	});
});

// ── round-trip tests ──────────────────────────────────────────────────────────

describe('round-trip: load then save', () => {
	it('round-trips a heading', () => {
		const source = '= Doc\n\n== My Section\n\nSome text.\n';
		const tiptap = loadAsciidoc(source);
		const saved = saveAsciidoc(tiptap, 'Doc');
		const reloaded = loadAsciidoc(saved);
		// Heading should survive
		const heading = reloaded.content!.find((n) => n.type === 'heading');
		expect(heading?.content![0].text).toBe('My Section');
	});

	it('round-trips a paragraph', () => {
		const source = '= Doc\n\nHello world.\n';
		const tiptap = loadAsciidoc(source);
		const saved = saveAsciidoc(tiptap, 'Doc');
		const reloaded = loadAsciidoc(saved);
		const para = reloaded.content!.find((n) => n.type === 'paragraph');
		expect(para?.content![0].text).toContain('Hello world.');
	});

	it('round-trips a bullet list', () => {
		const source = '= Doc\n\n* Alpha\n* Beta\n';
		const tiptap = loadAsciidoc(source);
		const saved = saveAsciidoc(tiptap, 'Doc');
		const reloaded = loadAsciidoc(saved);
		const list = reloaded.content!.find((n) => n.type === 'bulletList');
		expect(list?.content?.length).toBe(2);
	});

	it('preserves StyleConfig through round-trip', () => {
		const config = { ...DEFAULT_STYLE_CONFIG, listMarkerStyle: 'dash' as const };
		const source = '= Doc\n\n* Item\n';
		const tiptap = loadAsciidoc(source);
		const saved = saveAsciidoc(tiptap, 'Doc', config);
		const parsedConfig = parseStyleConfig(saved);
		expect(parsedConfig.listMarkerStyle).toBe('dash');
	});
});
