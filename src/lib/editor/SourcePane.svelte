<script lang="ts">
	let { source = '' }: { source: string } = $props();
</script>

<div class="source-pane">
	<div class="pane-header">AsciiDoc Source</div>
	<pre class="source-content"><code>{source}</code></pre>
</div>

<style>
	.source-pane {
		display: flex;
		flex-direction: column;
		height: 100%;
		border-left: 2px solid #c0c8d8;
		background: #1e1e2e;
		color: #cdd6f4;
		font-family: 'Cascadia Code', 'Fira Code', 'Menlo', monospace;
		font-size: 13px;
		min-width: 0;
	}

	.pane-header {
		padding: 6px 12px;
		background: #181825;
		color: #89b4fa;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		border-bottom: 1px solid #313244;
		flex-shrink: 0;
	}

	.source-content {
		margin: 0;
		padding: 16px;
		overflow: auto;
		flex: 1;
		white-space: pre-wrap;
		word-break: break-word;
		line-height: 1.5;
	}
</style>
