import type { JSONContent } from '@tiptap/core';
import type { StyleConfig } from '../../config/types.js';
import { DEFAULT_STYLE_CONFIG } from '../../config/defaults.js';
import { serializeStyleConfig } from '../../config/styleConfig.js';
import { serializeHeading } from './handlers/heading.js';
import { serializeParagraph } from './handlers/paragraph.js';
import { serializeList } from './handlers/list.js';
import { serializeTable } from './handlers/table.js';

type Serializer = (node: JSONContent, config: StyleConfig) => string;

const SERIALIZERS: Record<string, Serializer> = {
	heading: serializeHeading,
	paragraph: serializeParagraph,
	bulletList: serializeList,
	orderedList: serializeList,
	table: serializeTable
};

/**
 * Converts TipTap JSONContent back to an AsciiDoc string, prefixing the
 * StyleConfig as document attributes.
 */
export function saveAsciidoc(
	doc: JSONContent,
	title: string,
	config: StyleConfig = DEFAULT_STYLE_CONFIG
): string {
	const header = `= ${title}\n${serializeStyleConfig(config)}\n\n`;
	const body = convertNodes(doc.content ?? [], config);
	return header + body;
}

export function convertNodes(nodes: JSONContent[], config: StyleConfig): string {
	const parts: string[] = [];

	for (const node of nodes) {
		const serializer = SERIALIZERS[node.type ?? ''];
		if (serializer) {
			parts.push(serializer(node, config));
		}
		// Unknown node types are skipped; add new serializers to SERIALIZERS
	}

	return parts.join('\n\n') + '\n';
}
