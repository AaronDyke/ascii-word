import type { JSONContent } from '@tiptap/core';

/**
 * Serializes an array of TipTap inline nodes (text + marks) back to AsciiDoc
 * inline markup.
 */
export function serializeInline(nodes: JSONContent[]): string {
	return nodes
		.map((node) => {
			if (node.type !== 'text') return '';
			const text = node.text ?? '';
			const marks = (node.marks ?? []).map((m) => m.type);
			const isBold = marks.includes('bold');
			const isItalic = marks.includes('italic');

			if (isBold && isItalic) return `**_${text}_**`;
			if (isBold) return `**${text}**`;
			if (isItalic) return `_${text}_`;
			return text;
		})
		.join('');
}
