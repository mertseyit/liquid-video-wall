<script lang="ts">
	import { resolve } from '$app/paths';
	let { title }: { title: string } = $props();
</script>

<svelte:head>
	<title>{title} — Refract</title>
</svelte:head>

<main class="placeholder">
	<a class="back mono-label" href={resolve('/')}>← Back to the wall</a>
	<h1>{title}</h1>
	<p>Coming soon.</p>
</main>

<style>
	.placeholder {
		max-width: 960px;
		margin: 0 auto;
		padding: var(--space-9) var(--space-5);
	}

	.back {
		display: inline-block;
		margin-bottom: var(--space-6);
	}

	h1 {
		margin: 0 0 var(--space-3);
		color: var(--color-ink);
		font-size: var(--text-display);
		line-height: var(--leading-display);
		letter-spacing: var(--tracking-display);
		font-weight: 600;
	}
</style>
