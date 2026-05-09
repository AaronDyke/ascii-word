import type { JSONContent } from '@tiptap/core';
import type { AbstractBlock } from '../types.js';
import { parseInline } from '../inline.js';

export function handleTable(block: AbstractBlock): JSONContent {
	const rows = block.getRows();
	const tiptapRows: JSONContent[] = [];

	for (const row of rows.head) {
		tiptapRows.push(makeRow(row, true));
	}
	for (const row of rows.body) {
		tiptapRows.push(makeRow(row, false));
	}

	return { type: 'table', content: tiptapRows };
}

function makeRow(cells: AbstractBlock[], isHeader: boolean): JSONContent {
	return {
		type: 'tableRow',
		content: cells.map((cell) => makeCell(cell, isHeader))
	};
}

function makeCell(cell: AbstractBlock, isHeader: boolean): JSONContent {
	return {
		type: isHeader ? 'tableHeader' : 'tableCell',
		content: [{ type: 'paragraph', content: parseInline(cell.getText()) }]
	};
}
