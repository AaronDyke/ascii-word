import type { JSONContent } from '@tiptap/core';
import type { AbstractBlock } from '../types.js';
import { parseInline } from '../inline.js';

export function handleParagraph(block: AbstractBlock): JSONContent {
	const source: string = block.getSource();
	return {
		type: 'paragraph',
		content: parseInline(source)
	};
}
