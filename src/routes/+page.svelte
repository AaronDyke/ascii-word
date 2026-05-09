<script lang="ts">
	import { onMount } from 'svelte';
	import type { Editor } from '@tiptap/core';
	import { createEditor } from '$lib/editor/setup';
	import Toolbar from '$lib/editor/Toolbar.svelte';
	import StatusBar from '$lib/editor/StatusBar.svelte';
	import SourcePane from '$lib/editor/SourcePane.svelte';
	import { loadAsciidoc } from '$lib/converter/load/index';
	import { saveAsciidoc } from '$lib/converter/save/index';
	import { parseStyleConfig } from '$lib/config/styleConfig';
	import type { StyleConfig } from '$lib/config/types';
	import { DEFAULT_STYLE_CONFIG } from '$lib/config/defaults';

	let editorElement: HTMLDivElement;
	let editor: Editor | undefined = $state();
	let docTitle = $state('Untitled Document');
	let wordCount = $state(0);
	let saveStatus = $state('New document');
	let currentFileName: string | null = $state(null);
	let styleConfig: StyleConfig = $state({ ...DEFAULT_STYLE_CONFIG });
	let fileList: { name: string; title: string }[] = $state([]);
	let showFilePicker = $state(false);
	let splitView = $state(false);
	let liveSource = $state('');

	let autoSaveTimer: ReturnType<typeof setTimeout> | null = null;

	onMount(() => {
		const instance = createEditor(editorElement, SAMPLE_CONTENT);

		instance.on('update', () => {
			wordCount = countWords(instance.getText());
			saveStatus = 'Unsaved changes...';
			scheduleAutoSave();
			if (splitView) liveSource = saveAsciidoc(instance.getJSON(), docTitle, styleConfig);
		});

		editor = instance;
		wordCount = countWords(instance.getText());

		return () => {
			instance.destroy();
			if (autoSaveTimer) clearTimeout(autoSaveTimer);
		};
	});

	function countWords(text: string): number {
		return text.trim() ? text.trim().split(/\s+/).length : 0;
	}

	function scheduleAutoSave() {
		if (!currentFileName) return;
		if (autoSaveTimer) clearTimeout(autoSaveTimer);
		autoSaveTimer = setTimeout(() => saveFile(), 2000);
	}

	async function saveFile() {
		if (!editor) return;

		const fileName = currentFileName ?? sanitizeFileName(docTitle);
		const tiptapDoc = editor.getJSON();
		const asciidocContent = saveAsciidoc(tiptapDoc, docTitle, styleConfig);

		try {
			saveStatus = 'Saving...';
			const res = await fetch('/api/files', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: fileName, content: asciidocContent })
			});
			if (!res.ok) throw new Error(await res.text());
			const { saved } = await res.json();
			currentFileName = saved;
			saveStatus = 'Saved';
		} catch (err) {
			saveStatus = 'Save failed';
			console.error('Save error:', err);
		}
	}

	async function openFilePicker() {
		showFilePicker = true;
		try {
			const res = await fetch('/api/files');
			fileList = res.ok ? await res.json() : [];
		} catch {
			fileList = [];
		}
	}

	async function openFile(name: string) {
		showFilePicker = false;
		if (!editor) return;

		try {
			const res = await fetch(`/api/files/${encodeURIComponent(name)}`);
			if (!res.ok) throw new Error('File not found');
			const { content } = await res.json();

			styleConfig = parseStyleConfig(content);
			const tiptapDoc = loadAsciidoc(content);
			editor.commands.setContent(tiptapDoc);
			docTitle = name.replace(/\.adoc$/, '');
			currentFileName = name;
			saveStatus = 'Saved';
			wordCount = countWords(editor.getText());
		} catch (err) {
			saveStatus = 'Failed to open file';
			console.error('Open error:', err);
		}
	}

	function sanitizeFileName(title: string): string {
		return title.trim().replace(/[^a-zA-Z0-9._-]/g, '_') || 'untitled';
	}

	const SAMPLE_CONTENT = `
		<h2>Introduction</h2>
		<p>Welcome to AsciiWord — a Word-like editor that saves natively as AsciiDoc.</p>
		<h3>Features</h3>
		<ul>
			<li>Familiar Word-like interface</li>
			<li>AsciiDoc source storage</li>
			<li>Headings, lists, and tables</li>
		</ul>
		<h3>Quick Table</h3>
		<table>
			<tbody>
				<tr><th>Feature</th><th>Status</th></tr>
				<tr><td>Headings</td><td>Done</td></tr>
				<tr><td>Lists</td><td>Done</td></tr>
				<tr><td>Tables</td><td>Done</td></tr>
			</tbody>
		</table>
	`;
</script>

<div class="app">
	<!-- Title bar -->
	<div class="title-bar">
		<input
			class="doc-title"
			type="text"
			bind:value={docTitle}
			aria-label="Document title"
			placeholder="Document title"
		/>
		<div class="title-actions">
			<button class="action-btn" onclick={openFilePicker}>Open</button>
			<button class="action-btn" onclick={saveFile}>Save</button>
			<button
				class="action-btn"
				class:active={splitView}
				onclick={() => {
					splitView = !splitView;
					if (splitView && editor) liveSource = saveAsciidoc(editor.getJSON(), docTitle, styleConfig);
				}}
				title="Toggle split view"
			>⊟ Source</button>
		</div>
	</div>

	<Toolbar {editor} />

	<!-- File picker modal -->
	{#if showFilePicker}
		<dialog class="modal" open aria-label="Open Document">
			<h3>Open Document</h3>
			{#if fileList.length === 0}
				<p class="empty">No .adoc files found in the documents directory.</p>
			{:else}
				<ul class="file-list">
					{#each fileList as file}
						<li>
							<button onclick={() => openFile(file.name)}>{file.title}</button>
						</li>
					{/each}
				</ul>
			{/if}
			<button class="close-btn" onclick={() => (showFilePicker = false)}>Cancel</button>
		</dialog>
		<div class="modal-backdrop" role="presentation" onclick={() => (showFilePicker = false)}></div>
	{/if}

	<div class="workspace" class:split={splitView}>
		<div class="editor-pane">
			<div class="page" bind:this={editorElement}></div>
		</div>
		{#if splitView}
			<SourcePane source={liveSource} />
		{/if}
	</div>

	<StatusBar {wordCount} {saveStatus} />
</div>

<style>
	:global(*, *::before, *::after) { box-sizing: border-box; }
	:global(body) { margin: 0; font-family: Calibri, 'Segoe UI', Arial, sans-serif; }

	.app {
		display: flex;
		flex-direction: column;
		height: 100vh;
		overflow: hidden;
	}

	/* ── Title bar ── */
	.title-bar {
		background: #2c5fa8;
		padding: 6px 16px;
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.doc-title {
		font-size: 15px;
		color: white;
		background: transparent;
		border: none;
		border-bottom: 1px solid rgba(255,255,255,0.4);
		padding: 2px 4px;
		flex: 1;
		max-width: 400px;
		outline: none;
	}

	.doc-title::placeholder { color: rgba(255,255,255,0.6); }
	.doc-title:focus { border-bottom-color: white; }

	.title-actions { display: flex; gap: 6px; margin-left: auto; }

	.action-btn {
		padding: 4px 14px;
		font-size: 13px;
		background: rgba(255,255,255,0.15);
		color: white;
		border: 1px solid rgba(255,255,255,0.3);
		border-radius: 3px;
		cursor: pointer;
	}

	.action-btn:hover { background: rgba(255,255,255,0.25); }
	.action-btn.active { background: rgba(255,255,255,0.3); border-color: white; }

	/* ── Workspace / page ── */
	.workspace {
		flex: 1;
		overflow: hidden;
		display: flex;
	}

	.editor-pane {
		flex: 1;
		overflow-y: auto;
		background: #e8e8e8;
		display: flex;
		justify-content: center;
		padding: 32px 16px;
	}

	.workspace.split .editor-pane { flex: 1; }
	.workspace.split :global(.source-pane) { flex: 1; overflow: hidden; }

	.page {
		background: white;
		width: 816px;
		min-height: 1056px;
		padding: 72px 96px;
		box-shadow: 0 2px 8px rgba(0,0,0,0.15);
		font-family: 'Times New Roman', Times, serif;
		font-size: 12pt;
		line-height: 1.6;
	}

	:global(.page h1) { font-size: 2em; margin: 0.67em 0; }
	:global(.page h2) { font-size: 1.5em; margin: 0.75em 0; }
	:global(.page h3) { font-size: 1.17em; margin: 0.83em 0; }
	:global(.page p) { margin: 1em 0; }
	:global(.page ul, .page ol) { margin: 1em 0; padding-left: 2em; }
	:global(.page table) { border-collapse: collapse; width: 100%; margin: 1em 0; }
	:global(.page th, .page td) { border: 1px solid #ccc; padding: 0.4em 0.8em; }
	:global(.page th) { background: #f0f0f0; font-weight: bold; }
	:global(.page .ProseMirror) { outline: none; min-height: 900px; }

	/* ── File picker modal ── */
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(0,0,0,0.4);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 100;
	}

	.modal {
		background: white;
		border-radius: 6px;
		padding: 24px;
		min-width: 320px;
		max-width: 480px;
		box-shadow: 0 8px 32px rgba(0,0,0,0.2);
	}

	.modal h3 { margin: 0 0 16px; font-size: 16px; }

	.file-list {
		list-style: none;
		margin: 0 0 16px;
		padding: 0;
		max-height: 320px;
		overflow-y: auto;
	}

	.file-list li button {
		display: block;
		width: 100%;
		text-align: left;
		padding: 8px 12px;
		border: none;
		background: none;
		cursor: pointer;
		border-radius: 4px;
		font-size: 14px;
	}

	.file-list li button:hover { background: #f0f4ff; }

	.empty { color: #777; font-size: 14px; margin: 0 0 16px; }

	.close-btn {
		padding: 6px 16px;
		border: 1px solid #ccc;
		border-radius: 4px;
		background: white;
		cursor: pointer;
		font-size: 13px;
	}

	.close-btn:hover { background: #f5f5f5; }
</style>
