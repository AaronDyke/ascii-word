import { json, error } from '@sveltejs/kit';
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, basename, extname } from 'path';
import type { RequestHandler } from './$types';

// Directory where .adoc files are stored. In production this should be
// configurable; for now it defaults to a "documents" folder next to the
// project root.
const DOCS_DIR = join(process.cwd(), 'documents');

/** Ensure the documents directory exists. */
async function ensureDocsDir() {
	await mkdir(DOCS_DIR, { recursive: true });
}

/** GET /api/files — list all .adoc files */
export const GET: RequestHandler = async () => {
	await ensureDocsDir();
	const entries = await readdir(DOCS_DIR);
	const files = entries
		.filter((name: string) => extname(name) === '.adoc')
		.map((name: string) => ({ name, title: basename(name, '.adoc') }));
	return json(files);
};

/** POST /api/files — save a file. Body: { name: string, content: string } */
export const POST: RequestHandler = async ({ request }) => {
	await ensureDocsDir();
	const body = await request.json().catch(() => null);

	if (!body || typeof body.name !== 'string' || typeof body.content !== 'string') {
		error(400, 'Request body must have { name: string, content: string }');
	}

	// Sanitise filename: allow alphanumerics, hyphens, underscores, dots
	const safeName = body.name.replace(/[^a-zA-Z0-9._-]/g, '_');
	const fileName = safeName.endsWith('.adoc') ? safeName : `${safeName}.adoc`;
	const filePath = join(DOCS_DIR, fileName);

	await writeFile(filePath, body.content, 'utf-8');
	return json({ saved: fileName });
};
