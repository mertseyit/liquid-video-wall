<script lang="ts">
	import { onMount } from 'svelte';
	import { colors } from '#lib/styles/tokens.ts';
	import { isInView } from '#lib/wall/playback.ts';

	let canvas: HTMLCanvasElement;

	const RENDER_SCALE = 0.5;

	onMount(() => {
		let disposed = false;
		let cleanup = () => {};

		void (async () => {
			const THREE = await import('three');
			const { liquidVertex, liquidFragment } = await import('#lib/liquid/liquidShader.ts');
			if (disposed) return;

			const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
			const renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: false });
			renderer.setPixelRatio(1);

			const uniforms = {
				uTime: { value: 12 },
				uResolution: { value: new THREE.Vector2(1, 1) },
				uColors: {
					value: [colors.liquid1, colors.liquid2, colors.liquid3, colors.bg].map(
						(c) => new THREE.Color(c)
					)
				}
			};
			const material = new THREE.ShaderMaterial({
				vertexShader: liquidVertex,
				fragmentShader: liquidFragment,
				uniforms
			});
			const geometry = new THREE.PlaneGeometry(2, 2);
			const scene = new THREE.Scene();
			scene.add(new THREE.Mesh(geometry, material));
			const camera = new THREE.Camera();

			const resize = () => {
				const w = Math.max(1, Math.round(canvas.clientWidth * RENDER_SCALE));
				const h = Math.max(1, Math.round(canvas.clientHeight * RENDER_SCALE));
				renderer.setSize(w, h, false);
				uniforms.uResolution.value.set(w, h);
				renderer.render(scene, camera);
			};
			const ro = new ResizeObserver(resize);
			ro.observe(canvas);

			let inView = true;
			let raf = 0;
			let last = performance.now();
			const frame = (now: number) => {
				uniforms.uTime.value += (now - last) / 1000;
				last = now;
				renderer.render(scene, camera);
				raf = requestAnimationFrame(frame);
			};
			const update = () => {
				const run = !reducedMotion && inView && document.visibilityState === 'visible';
				cancelAnimationFrame(raf);
				if (run) {
					last = performance.now();
					raf = requestAnimationFrame(frame);
				}
			};
			const io = new IntersectionObserver(
				([entry]) => {
					inView = isInView(entry);
					update();
				},
				{ threshold: [0, 0.01] }
			);
			io.observe(canvas);
			document.addEventListener('visibilitychange', update);
			resize();
			update();

			cleanup = () => {
				cancelAnimationFrame(raf);
				io.disconnect();
				ro.disconnect();
				document.removeEventListener('visibilitychange', update);
				geometry.dispose();
				material.dispose();
				renderer.dispose();
			};
		})();

		return () => {
			disposed = true;
			cleanup();
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		background: var(--color-bg);
	}
</style>
