import type { JSONContent } from '@tiptap/core';
import type { AbstractBlock } from '../types.js';
import { parseInline } from '../inline.js';

export function handleList(block: AbstractBlock): JSONContent {
	const context = block.getContext();
	const listType = context === 'olist' ? 'orderedList' : 'bulletList';

	return {
		type: listType,
		content: block.getBlocks().map((item: AbstractBlock) => handleListItem(item))
	};
}

function handleListItem(item: AbstractBlock): JSONContent {
	const textContent: JSONContent = {
		type: 'paragraph',
		content: parseInline(item.getText())
	};

	const children = item.getBlocks();
	if (children.length === 0) {
		return { type: 'listItem', content: [textContent] };
	}

	// Nested lists
	const nestedNodes: JSONContent[] = children.map((child: AbstractBlock) => {
		const ctx = child.getContext();
		if (ctx === 'ulist' || ctx === 'olist') {
			return handleList(child);
		}
		return { type: 'paragraph', content: parseInline(child.getSource()) };
	});

	return { type: 'listItem', content: [textContent, ...nestedNodes] };
}
