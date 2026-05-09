import type { JSONContent } from '@tiptap/core';

interface Token {
	text: string;
	bold: boolean;
	italic: boolean;
}

/**
 * Parses a string containing AsciiDoc inline markup into an array of TipTap
 * text nodes with appropriate marks applied.
 *
 * Handles: **bold**, *bold*, __italic__, _italic_ (constrained forms).
 * Inline markup can be combined (e.g. *_bold italic_*).
 */
export function parseInline(source: string): JSONContent[] {
	if (!source) return [];

	const tokens = tokenize(source);
	return tokens
		.filter((t) => t.text.length > 0)
		.map((t) => {
			const node: JSONContent = { type: 'text', text: t.text };
			const marks: { type: string }[] = [];
			if (t.bold) marks.push({ type: 'bold' });
			if (t.italic) marks.push({ type: 'italic' });
			if (marks.length > 0) node.marks = marks;
			return node;
		});
}

function tokenize(source: string): Token[] {
	const tokens: Token[] = [];
	// Pattern handles **strong**, *strong*, __em__, _em_ (constrained)
	const pattern = /(\*\*(.+?)\*\*|\*(\w[^*]*\w|\w)\*|__(.+?)__|_(\w[^_]*\w|\w)_)/g;
	let last = 0;

	for (const match of source.matchAll(pattern)) {
		const start = match.index!;
		if (start > last) {
			tokens.push({ text: source.slice(last, start), bold: false, italic: false });
		}

		const full = match[0];
		const isBold = full.startsWith('**') || (full.startsWith('*') && !full.startsWith('__'));
		const isItalic = full.startsWith('__') || full.startsWith('_');
		const inner = match[2] ?? match[3] ?? match[4] ?? match[5] ?? '';

		tokens.push({ text: inner, bold: isBold, italic: isItalic });
		last = start + full.length;
	}

	if (last < source.length) {
		tokens.push({ text: source.slice(last), bold: false, italic: false });
	}

	return tokens;
}
