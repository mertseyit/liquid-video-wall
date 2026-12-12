<script lang="ts">
	import '@fontsource-variable/plus-jakarta-sans';
	import '@fontsource/jetbrains-mono/400.css';
	import '#lib/styles/global.css';
	import favicon from '#lib/assets/favicon.svg';
	import NarrowScreenNotice from '#lib/components/NarrowScreenNotice.svelte';
	import { gateView } from '#lib/viewport.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Genişlik bilinene kadar site gizli çizilir: SSR HTML'inde içerik (SEO) olur, yanlış görünüm yanıp sönmez.
	let width = $state<number | undefined>(undefined);
	const view = $derived(gateView(width));
</script>

<svelte:window bind:innerWidth={width} />

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Refract — Moving pictures, held in glass</title>
</svelte:head>

{#if view === 'notice'}
	<NarrowScreenNotice />
{:else}
	<div class="gate" class:pending={view === 'pending'}>
		{@render children()}
	</div>
{/if}

<style>
	.gate {
		display: contents;
	}

	.pending {
		visibility: hidden;
	}
</style>
