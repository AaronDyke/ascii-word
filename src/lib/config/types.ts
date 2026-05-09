export type ListMarkerStyle = 'asterisk' | 'dash' | 'dot';
export type HeadingStyle = 'equals-prefix' | 'equals-wrap';

export interface StyleConfig {
	listMarkerStyle: ListMarkerStyle;
	headingStyle: HeadingStyle;
	indentationUnit: number;
	tableHeader: boolean;
}
