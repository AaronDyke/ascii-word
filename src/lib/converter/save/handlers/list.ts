import type { JSONContent } from '@tiptap/core';
import type { StyleConfig } from '../../../config/types.js';
import { serializeInline } from '../inline.js';

export function serializeList(node: JSONContent, config: StyleConfig, depth = 0): string {
	const isOrdered = node.type === 'orderedList';
	const lines: string[] = [];

	for (const item of node.content ?? []) {
		lines.push(...serializeListItem(item, config, isOrdered, depth));
	}

	return lines.join('\n');
}

function serializeListItem(
	item: JSONContent,
	config: StyleConfig,
	isOrdered: boolean,
	depth: number
): string[] {
	const lines: string[] = [];
	const marker = isOrdered ? '.'.repeat(depth + 1) : listMarker(config, depth);

	for (const child of item.content ?? []) {
		if (child.type === 'paragraph') {
			lines.push(`${marker} ${serializeInline(child.content ?? [])}`);
		} else if (child.type === 'bulletList' || child.type === 'orderedList') {
			lines.push(serializeList(child, config, depth + 1));
		}
	}

	return lines;
}

function listMarker(config: StyleConfig, depth: number): string {
	if (config.listMarkerStyle === 'dash') return '-'.repeat(depth + 1);
	// asterisk (default) and dot both use '*' with nesting indicated by repeat count
	return '*'.repeat(depth + 1);
}
