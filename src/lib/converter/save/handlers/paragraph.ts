import type { JSONContent } from '@tiptap/core';
import type { StyleConfig } from '../../../config/types.js';
import { serializeInline } from '../inline.js';

export function serializeParagraph(node: JSONContent, _config: StyleConfig): string {
	return serializeInline(node.content ?? []);
}
