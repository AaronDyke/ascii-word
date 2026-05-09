import { json, error } from '@sveltejs/kit';
import { readFile } from 'fs/promises';
import { join, extname } from 'path';
import type { RequestHandler } from './$types';

const DOCS_DIR = join(process.cwd(), 'documents');

/** GET /api/files/:name — return the raw AsciiDoc content for a file */
export const GET: RequestHandler = async ({ params }) => {
	const { name } = params;

	// Only allow .adoc files and block path traversal
	if (!name || name.includes('..') || name.includes('/') || extname(name) !== '.adoc') {
		error(400, 'Invalid file name');
	}

	const filePath = join(DOCS_DIR, name);
	const content = await readFile(filePath, 'utf-8').catch(() => {
		error(404, `File not found: ${name}`);
	});

	return json({ name, content });
};
