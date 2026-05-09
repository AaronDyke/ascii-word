import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { Table, TableRow, TableHeader, TableCell } from '@tiptap/extension-table';

export function createEditor(element: HTMLElement, content?: string): Editor {
	return new Editor({
		element,
		extensions: [
			StarterKit,
			Table.configure({ resizable: false }),
			TableRow,
			TableHeader,
			TableCell
		],
		content: content ?? '<p>Start typing...</p>',
		autofocus: true
	});
}
