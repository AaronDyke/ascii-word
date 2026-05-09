import AsciidoctorModule from 'asciidoctor';
import type { JSONContent } from '@tiptap/core';
import type { AbstractBlock } from './types.js';
import { handleHeading } from './handlers/heading.js';
import { handleParagraph } from './handlers/paragraph.js';
import { handleList } from './handlers/list.js';
import { handleTable } from './handlers/table.js';

// Handle CJS/ESM interop: in the browser Vite may wrap the module so the
// factory is at .default rather than being the default export directly.
const factory =
	typeof AsciidoctorModule === 'function'
		? AsciidoctorModule
		: (AsciidoctorModule as unknown as { default: () => unknown }).default;
const asciidoctor = factory() as { load: (src: string) => unknown };

/** Handlers that return a single TipTap node. */
type SingleHandler = (block: AbstractBlock) => JSONContent;

const SINGLE_HANDLERS: Record<string, SingleHandler> = {
	paragraph: handleParagraph,
	ulist: handleList,
	olist: handleList,
	table: handleTable
};

/**
 * Converts an AsciiDoc source string into TipTap JSONContent.
 */
export function loadAsciidoc(source: string): JSONContent {
	const doc = asciidoctor.load(source) as unknown as AbstractBlock;
	const content = convertBlocks(doc.getBlocks());
	return { type: 'doc', content };
}

export function convertBlocks(blocks: AbstractBlock[]): JSONContent[] {
	const nodes: JSONContent[] = [];
	for (const block of blocks) {
		const ctx = block.getContext();
		if (ctx === 'section') {
			// Sections flatten into [heading, ...body] at the same level
			nodes.push(handleHeading(block));
			nodes.push(...convertBlocks(block.getBlocks()));
		} else {
			const handler = SINGLE_HANDLERS[ctx];
			if (handler) nodes.push(handler(block));
			// Unknown contexts are silently skipped; add new handlers to SINGLE_HANDLERS
		}
	}
	return nodes;
}
