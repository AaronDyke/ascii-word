/**
 * Minimal structural typing for asciidoctor.js AST blocks.
 * Only the methods actually used by the converters are listed.
 */
export interface AbstractBlock {
	getContext(): string;
	getTitle(): string | undefined;
	getLevel(): number;
	getSource(): string;
	getText(): string;
	getBlocks(): AbstractBlock[];
	getRows(): { head: AbstractBlock[][]; body: AbstractBlock[][]; foot: AbstractBlock[][] };
	getStyle(): string | undefined;
}
