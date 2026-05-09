import type { JSONContent } from '@tiptap/core';
import type { StyleConfig } from '../../../config/types.js';
import { serializeInline } from '../inline.js';

export function serializeHeading(node: JSONContent, config: StyleConfig): string {
	const level = node.attrs?.level ?? 1;
	const text = serializeInline(node.content ?? []);

	if (config.headingStyle === 'equals-wrap') {
		const markers = '='.repeat(level);
		return `${markers} ${text} ${markers}`;
	}
	// Default: equals-prefix  (== Heading)
	return `${'='.repeat(level)} ${text}`;
}
