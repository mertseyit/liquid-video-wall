<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { videos } from '#lib/data/videos.ts';
	import { PanController } from '#lib/wall/pan.ts';
	import { wallKeyAction } from '#lib/wall/keys.ts';
	import { isInView, shouldRender } from '#lib/wall/playback.ts';
	import type { WallRenderer } from '#lib/wall/WallRenderer.ts';

	let section: HTMLElement;
	let canvas = $state<HTMLCanvasElement>();
	let fallback = $state(false);
	let dragging = $state(false);

	const videoHref = (slug: string) => resolve('/video/[slug]', { slug });

	function hasWebGL(): boolean {
		try {
			return !!document.createElement('canvas').getContext('webgl2');
		} catch {
			return false;
		}
	}

	onMount(() => {
		if (!hasWebGL() || !canvas) {
			fallback = true;
			return;
		}
		const el = canvas;
		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const pan = new PanController({ friction: reducedMotion ? 0 : 0.92 });
		let renderer: WallRenderer | null = null;
		let disposed = false;
		let inView = false;

		const updateActive = () =>
			renderer?.setActive(
				shouldRender({ pageVisible: document.visibilityState === 'visible', inView })
			);

		const tileStep = () => el.clientWidth * 0.27;

		const onPointerDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			el.setPointerCapture(e.pointerId);
			pan.down(e.clientX, e.clientY, e.timeStamp);
			dragging = true;
			renderer?.clearPointer();
		};
		const onPointerMove = (e: PointerEvent) => {
			if (pan.dragging) pan.move(e.clientX, e.clientY, e.timeStamp);
			else renderer?.setPointer(e.clientX, e.clientY);
		};
		const onPointerUp = (e: PointerEvent) => {
			if (!pan.dragging) return;
			const { wasClick } = pan.up(e.timeStamp);
			dragging = false;
			if (wasClick) {
				const slug = renderer?.pick(e.clientX, e.clientY);
				if (slug) void goto(videoHref(slug));
			}
		};
		// İptal edilen basış (dokunma kesintisi, sistem hareketi, capture kaybı) asla tıklama sayılmaz.
		const onPointerCancel = () => {
			pan.cancel();
			dragging = false;
		};
		const onPointerLeave = () => renderer?.clearPointer();
		const onWheel = (e: WheelEvent) => {
			// Dikey tekerlek sayfayı kaydırır; sadece yatay hareket duvarı kaydırır.
			if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
			e.preventDefault();
			pan.nudge(-e.deltaX, 0);
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.target !== section) return;
			const action = wallKeyAction(e.key, tileStep());
			if (!action) return;
			e.preventDefault();
			if (action.type === 'nudge') {
				pan.nudge(action.dx, action.dy);
				return;
			}
			const r = el.getBoundingClientRect();
			const slug = renderer?.pick(r.left + r.width / 2, r.top + r.height / 2);
			if (slug) void goto(videoHref(slug));
		};

		el.addEventListener('pointerdown', onPointerDown);
		el.addEventListener('pointermove', onPointerMove);
		el.addEventListener('pointerup', onPointerUp);
		el.addEventListener('pointercancel', onPointerCancel);
		el.addEventListener('lostpointercapture', onPointerCancel);
		el.addEventListener('pointerleave', onPointerLeave);
		el.addEventListener('wheel', onWheel, { passive: false });
		section.addEventListener('keydown', onKey);

		const io = new IntersectionObserver(
			([entry]) => {
				inView = isInView(entry);
				updateActive();
			},
			{ threshold: [0, 0.01] }
		);
		const ro = new ResizeObserver(() =>
			renderer?.resize(el.clientWidth, el.clientHeight, devicePixelRatio)
		);
		document.addEventListener('visibilitychange', updateActive);

		void import('#lib/wall/WallRenderer.ts').then(({ WallRenderer }) => {
			if (disposed) return;
			try {
				renderer = new WallRenderer({
					canvas: el,
					videos,
					reducedMotion,
					onFrame: (dt) => {
						pan.step(dt);
						// Ekranda aşağı sürükleme = düzlemde y azalır (düzlemde y yukarı).
						renderer?.setOffset(pan.offsetX, -pan.offsetY);
					}
				});
			} catch {
				fallback = true;
				return;
			}
			renderer.resize(el.clientWidth, el.clientHeight, devicePixelRatio);
			io.observe(section);
			ro.observe(el);
		});

		return () => {
			disposed = true;
			io.disconnect();
			ro.disconnect();
			document.removeEventListener('visibilitychange', updateActive);
			el.removeEventListener('pointerdown', onPointerDown);
			el.removeEventListener('pointermove', onPointerMove);
			el.removeEventListener('pointerup', onPointerUp);
			el.removeEventListener('pointercancel', onPointerCancel);
			el.removeEventListener('lostpointercapture', onPointerCancel);
			el.removeEventListener('pointerleave', onPointerLeave);
			el.removeEventListener('wheel', onWheel);
			section.removeEventListener('keydown', onKey);
			renderer?.dispose();
		};
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<section
	id="wall"
	class="wall"
	bind:this={section}
	tabindex="0"
	aria-label="Video wall. Use arrow keys to pan, Enter to open the video in the center."
>
	{#if fallback}
		<ul class="fallback">
			{#each videos as v (v.slug)}
				<li>
					<a href={videoHref(v.slug)}>
						<img src={v.poster} alt="" loading="lazy" />
						<span class="mono-label">{v.code} · {v.category}</span>
						<strong>{v.title}</strong>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<canvas bind:this={canvas} class:dragging aria-hidden="true"></canvas>
		<ul class="visually-hidden">
			{#each videos as v (v.slug)}
				<li><a href={videoHref(v.slug)} tabindex="-1">{v.title} — {v.subtitle}</a></li>
			{/each}
		</ul>
	{/if}

	<div class="fade" aria-hidden="true"></div>
	<span class="corner left mono-label" aria-hidden="true">Refract · Liquid glass archive</span>
	<span class="corner right mono-label" aria-hidden="true">Drag to explore</span>
</section>

<style>
	.wall {
		position: relative;
		height: 100svh;
		overflow: hidden;
		background: var(--color-bg);
		outline: none;
	}

	.wall:focus-visible {
		box-shadow: inset 0 0 0 2px var(--color-accent-from);
	}

	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		cursor: grab;
		touch-action: none;
	}

	canvas.dragging {
		cursor: grabbing;
	}

	.fade {
		position: absolute;
		inset: 0 0 auto;
		height: var(--space-9);
		background: linear-gradient(var(--color-bg), transparent);
		pointer-events: none;
	}

	.corner {
		position: absolute;
		bottom: var(--space-5);
		pointer-events: none;
	}

	.corner.left {
		left: var(--space-5);
	}

	.corner.right {
		right: var(--space-5);
	}

	.fallback {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: var(--space-5);
		margin: 0;
		padding: var(--space-9) var(--space-5);
		list-style: none;
		height: 100%;
		overflow-y: auto;
	}

	.fallback a {
		display: grid;
		gap: var(--space-2);
		color: var(--color-ink);
	}

	.fallback img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--radius-card);
		box-shadow: var(--shadow-md);
		background: var(--color-liquid-3);
	}
</style>
