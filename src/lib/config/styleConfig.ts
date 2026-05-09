import type { StyleConfig, ListMarkerStyle, HeadingStyle } from './types.js';
import { DEFAULT_STYLE_CONFIG } from './defaults.js';

const ATTR_MAP: Record<string, keyof StyleConfig> = {
	'list-style': 'listMarkerStyle',
	'heading-style': 'headingStyle',
	'indent-unit': 'indentationUnit',
	'table-header': 'tableHeader'
};

/**
 * Parses AsciiDoc document attributes from the header portion of a document
 * string and returns a StyleConfig. Unrecognised or missing attributes fall
 * back to defaults.
 */
export function parseStyleConfig(asciidocSource: string): StyleConfig {
	const config: StyleConfig = { ...DEFAULT_STYLE_CONFIG };

	const headerLines = extractHeader(asciidocSource);
	for (const line of headerLines) {
		const match = line.match(/^:([^:]+):\s*(.*)$/);
		if (!match) continue;
		const [, attrName, value] = match;
		const field = ATTR_MAP[attrName];
		if (!field) continue;

		if (field === 'indentationUnit') {
			const n = parseInt(value, 10);
			if (!isNaN(n) && n > 0) config.indentationUnit = n;
		} else if (field === 'tableHeader') {
			config.tableHeader = value.trim().toLowerCase() !== 'false';
		} else if (field === 'listMarkerStyle') {
			const v = value.trim() as ListMarkerStyle;
			if (['asterisk', 'dash', 'dot'].includes(v)) config.listMarkerStyle = v;
		} else if (field === 'headingStyle') {
			const v = value.trim() as HeadingStyle;
			if (['equals-prefix', 'equals-wrap'].includes(v)) config.headingStyle = v;
		}
	}

	return config;
}

/**
 * Serializes a StyleConfig as AsciiDoc document attributes.
 */
export function serializeStyleConfig(config: StyleConfig): string {
	return [
		`:list-style: ${config.listMarkerStyle}`,
		`:heading-style: ${config.headingStyle}`,
		`:indent-unit: ${config.indentationUnit}`,
		`:table-header: ${config.tableHeader}`
	].join('\n');
}

/**
 * Extracts lines from the AsciiDoc header (before the first blank line after
 * optional title/author/revision lines).
 */
function extractHeader(source: string): string[] {
	const lines = source.split('\n');
	const headerLines: string[] = [];

	// Skip optional title (= Title), author, revision lines at start
	let i = 0;
	while (i < lines.length && lines[i].trim() === '') i++;

	// Title line starts with "= "
	if (i < lines.length && lines[i].startsWith('= ')) i++;
	// Author line (optional, non-empty, no leading =/:)
	if (i < lines.length && lines[i].trim() && !lines[i].startsWith(':') && !lines[i].startsWith('=')) i++;
	// Revision line (optional)
	if (i < lines.length && lines[i].trim() && !lines[i].startsWith(':') && !lines[i].startsWith('=')) i++;

	// Collect attribute lines until blank line or non-attribute content
	while (i < lines.length) {
		const line = lines[i];
		if (line.trim() === '') break;
		if (line.match(/^:[^:]+:/)) headerLines.push(line);
		i++;
	}

	return headerLines;
}
