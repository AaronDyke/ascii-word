<script lang="ts">
	import type { Editor } from '@tiptap/core';
	import type { Level } from '@tiptap/extension-heading';

	let { editor }: { editor: Editor | undefined } = $props();

	function isActive(name: string, attrs?: Record<string, unknown>) {
		return editor?.isActive(name, attrs) ?? false;
	}

	function setHeading(level: Level) {
		editor?.chain().focus().toggleHeading({ level }).run();
	}

	const headingLevels: Level[] = [1, 2, 3, 4, 5, 6];
</script>

<div class="toolbar" role="toolbar" aria-label="Formatting">
	<!-- Heading selector -->
	<select
		class="heading-select"
		aria-label="Heading level"
		onchange={(e) => {
			const val = (e.target as HTMLSelectElement).value;
			if (val === '0') {
				editor?.chain().focus().setParagraph().run();
			} else {
				setHeading(Number(val) as Level);
			}
		}}
	>
		<option value="0">Paragraph</option>
		{#each headingLevels as level}
			<option value={level} selected={isActive('heading', { level })}>Heading {level}</option>
		{/each}
	</select>

	<span class="separator"></span>

	<!-- Bold -->
	<button
		class:active={isActive('bold')}
		onclick={() => editor?.chain().focus().toggleBold().run()}
		title="Bold (Ctrl+B)"
		aria-label="Bold"
	>
		<strong>B</strong>
	</button>

	<!-- Italic -->
	<button
		class:active={isActive('italic')}
		onclick={() => editor?.chain().focus().toggleItalic().run()}
		title="Italic (Ctrl+I)"
		aria-label="Italic"
	>
		<em>I</em>
	</button>

	<!-- Underline placeholder (no underline in StarterKit, shown disabled) -->
	<button disabled title="Underline (not yet supported)" aria-label="Underline">
		<span style="text-decoration:underline">U</span>
	</button>

	<span class="separator"></span>

	<!-- Bullet list -->
	<button
		class:active={isActive('bulletList')}
		onclick={() => editor?.chain().focus().toggleBulletList().run()}
		title="Bullet list"
		aria-label="Bullet list"
	>
		&#8226;&#8213;
	</button>

	<!-- Ordered list -->
	<button
		class:active={isActive('orderedList')}
		onclick={() => editor?.chain().focus().toggleOrderedList().run()}
		title="Numbered list"
		aria-label="Numbered list"
	>
		1&#8213;
	</button>

	<span class="separator"></span>

	<!-- Insert table -->
	<button
		onclick={() =>
			editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
		title="Insert table"
		aria-label="Insert table"
	>
		&#9638;
	</button>
</div>

<style>
	.toolbar {
		display: flex;
		align-items: center;
		gap: 2px;
		padding: 4px 12px;
		background: #f3f3f3;
		border-bottom: 1px solid #d0d0d0;
		flex-wrap: wrap;
	}

	.heading-select {
		padding: 3px 6px;
		font-size: 13px;
		border: 1px solid #ccc;
		border-radius: 3px;
		background: white;
		cursor: pointer;
	}

	button {
		padding: 4px 8px;
		min-width: 28px;
		font-size: 13px;
		border: 1px solid transparent;
		border-radius: 3px;
		background: transparent;
		cursor: pointer;
		line-height: 1;
	}

	button:hover:not(:disabled) {
		background: #e0e0e0;
		border-color: #bbb;
	}

	button.active {
		background: #d0d8e8;
		border-color: #7090c0;
	}

	button:disabled {
		opacity: 0.4;
		cursor: default;
	}

	.separator {
		width: 1px;
		height: 20px;
		background: #ccc;
		margin: 0 4px;
	}
</style>
