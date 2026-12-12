<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const video = $derived(data.video);
</script>

<svelte:head>
	<title>{video.title} — Refract</title>
</svelte:head>

<main class="placeholder">
	<a class="back mono-label" href={resolve('/')}>← Back to the wall</a>
	<p class="mono-label">{video.code} · {video.category}</p>
	<h1>{video.title}</h1>
	<p class="subtitle">{video.subtitle}</p>
	<video src={video.src} poster={video.poster} controls muted loop playsinline></video>
	<p class="soon">Coming soon.</p>
</main>

<style>
	.placeholder {
		max-width: 960px;
		margin: 0 auto;
		padding: var(--space-9) var(--space-5);
	}

	h1 {
		margin: var(--space-2) 0;
		color: var(--color-ink);
		font-size: var(--text-display);
		line-height: var(--leading-display);
		letter-spacing: var(--tracking-display);
		font-weight: 600;
	}

	.subtitle {
		margin: 0 0 var(--space-6);
	}

	.back {
		display: inline-block;
		margin-bottom: var(--space-6);
	}

	video {
		width: 100%;
		border-radius: var(--radius-card);
		box-shadow: var(--shadow-md);
		background: var(--color-liquid-3);
	}

	.soon {
		color: var(--color-text-muted);
	}
</style>
