<script lang="ts">
	let {
		wordCount = 0,
		saveStatus = 'Saved'
	}: {
		wordCount?: number;
		saveStatus?: string;
	} = $props();
</script>

<div class="status-bar">
	<span class="save-status">{saveStatus}</span>
	<span class="word-count">{wordCount} word{wordCount === 1 ? '' : 's'}</span>
</div>

<style>
	.status-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 3px 16px;
		background: #2c5fa8;
		color: white;
		font-size: 12px;
	}
</style>
