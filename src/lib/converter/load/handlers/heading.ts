import type { JSONContent } from '@tiptap/core';
import type { AbstractBlock } from '../types.js';

export function handleHeading(block: AbstractBlock): JSONContent {
	// asciidoctor section level 1 (==) → h2, level 2 (===) → h3, etc.
	const level = Math.min(block.getLevel() + 1, 6);
	return {
		type: 'heading',
		attrs: { level },
		content: [{ type: 'text', text: block.getTitle() ?? '' }]
	};
}
