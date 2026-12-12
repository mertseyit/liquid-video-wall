<script lang="ts">
	import { resolve } from '$app/paths';
	import LiquidBackground from './LiquidBackground.svelte';
</script>

<section class="hero" aria-labelledby="hero-title">
	<LiquidBackground />

	<div class="content">
		<div class="meta">
			<span class="badge"><span class="dot" aria-hidden="true"></span>New loops every Friday</span>
			<span class="mono-label">Video archive · Vol. 01</span>
		</div>

		<h1 id="hero-title">
			<span>Moving pictures,</span>
			<span class="accent">held in glass.</span>
		</h1>

		<p class="lead">
			An open archive of short loops and quiet studies: sea, sky, cities at night. Drag anywhere to
			wander the wall.
		</p>

		<div class="actions">
			<a class="btn primary" href="#wall">Explore the wall <span aria-hidden="true">→</span></a>
			<a class="btn secondary" href={resolve('/categories')}>Browse categories</a>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: 100svh;
		display: grid;
		place-items: center;
		overflow: hidden;
		isolation: isolate;
	}

	.content {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: var(--space-9) var(--space-5) var(--space-8);
	}

	.meta {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.badge,
	.btn.secondary {
		background: var(--glass-surface);
		box-shadow:
			inset 0 0 0 1px var(--glass-edge),
			var(--shadow-sm);
		backdrop-filter: blur(var(--glass-blur));
		-webkit-backdrop-filter: blur(var(--glass-blur));
	}

	.badge {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-pill);
		font-size: var(--text-ui);
		font-weight: 500;
		color: var(--color-ink);
	}

	.dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-success);
	}

	h1 {
		display: flex;
		flex-direction: column;
		margin: var(--space-7) 0 var(--space-6);
		font-size: var(--text-display);
		line-height: var(--leading-display);
		letter-spacing: var(--tracking-display);
		font-weight: 600;
		color: var(--color-ink);
	}

	.accent {
		/* Satır sonundaki harfler (ör. "s.") kırpılmasın. */
		padding: 0 0.04em 0.12em;
		background: linear-gradient(90deg, var(--color-accent-from), var(--color-accent-to));
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}

	.lead {
		max-width: 40ch;
		margin: 0 0 var(--space-6);
		font-size: var(--text-body);
		color: var(--color-text);
	}

	.actions {
		display: flex;
		gap: var(--space-3);
	}

	.btn {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		height: var(--button-height);
		padding: 0 var(--space-5);
		border-radius: var(--radius-pill);
		font-size: var(--text-ui);
		font-weight: 600;
		transition: transform var(--duration-hover) var(--ease-out);
	}

	.btn:hover {
		transform: translateY(-1px);
	}

	.primary {
		background: var(--color-ink);
		color: var(--color-white);
		box-shadow: var(--shadow-sm);
	}

	.secondary {
		color: var(--color-ink);
	}
</style>
