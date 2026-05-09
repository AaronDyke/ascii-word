import type { JSONContent } from '@tiptap/core';
import type { StyleConfig } from '../../../config/types.js';
import { serializeInline } from '../inline.js';

export function serializeTable(node: JSONContent, _config: StyleConfig): string {
	const lines: string[] = ['|==='];

	for (const row of node.content ?? []) {
		const cells = row.content ?? [];
		const isHeader = cells.some((c) => c.type === 'tableHeader');
		const cellTexts = cells.map((cell) => {
			const para = (cell.content ?? []).find((n) => n.type === 'paragraph');
			return serializeInline(para?.content ?? []);
		});
		lines.push('|' + cellTexts.join(' |'));
		if (isHeader) lines.push('');
	}

	lines.push('|===');
	return lines.join('\n');
}
