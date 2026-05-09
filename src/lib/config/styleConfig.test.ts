import { describe, it, expect } from 'vitest';
import { parseStyleConfig, serializeStyleConfig } from './styleConfig.js';
import { DEFAULT_STYLE_CONFIG } from './defaults.js';

describe('parseStyleConfig', () => {
	it('returns defaults when no attributes present', () => {
		const result = parseStyleConfig('= My Doc\n\n== Section\n\nSome text.');
		expect(result).toEqual(DEFAULT_STYLE_CONFIG);
	});

	it('parses list-style attribute', () => {
		const source = '= Doc\n:list-style: dash\n\n== Section\n';
		expect(parseStyleConfig(source).listMarkerStyle).toBe('dash');
	});

	it('parses heading-style attribute', () => {
		const source = '= Doc\n:heading-style: equals-wrap\n\n== Section\n';
		expect(parseStyleConfig(source).headingStyle).toBe('equals-wrap');
	});

	it('parses indent-unit as integer', () => {
		const source = '= Doc\n:indent-unit: 4\n\n== Section\n';
		expect(parseStyleConfig(source).indentationUnit).toBe(4);
	});

	it('parses table-header false', () => {
		const source = '= Doc\n:table-header: false\n\n== Section\n';
		expect(parseStyleConfig(source).tableHeader).toBe(false);
	});

	it('ignores unknown attributes', () => {
		const source = '= Doc\n:foo: bar\n\nContent.';
		expect(parseStyleConfig(source)).toEqual(DEFAULT_STYLE_CONFIG);
	});

	it('falls back to default for invalid list-style value', () => {
		const source = '= Doc\n:list-style: invalid\n\nContent.';
		expect(parseStyleConfig(source).listMarkerStyle).toBe(DEFAULT_STYLE_CONFIG.listMarkerStyle);
	});
});

describe('serializeStyleConfig', () => {
	it('round-trips the default config', () => {
		const serialized = serializeStyleConfig(DEFAULT_STYLE_CONFIG);
		const parsed = parseStyleConfig(`= Doc\n${serialized}\n\nContent.`);
		expect(parsed).toEqual(DEFAULT_STYLE_CONFIG);
	});

	it('contains all four attribute keys', () => {
		const serialized = serializeStyleConfig(DEFAULT_STYLE_CONFIG);
		expect(serialized).toContain(':list-style:');
		expect(serialized).toContain(':heading-style:');
		expect(serialized).toContain(':indent-unit:');
		expect(serialized).toContain(':table-header:');
	});
});
