<main class="notice">
	<div class="card">
		<span class="logo">RF</span>
		<h1>Best on a bigger screen.</h1>
		<p>
			Refract is a drag-to-explore video wall built for desktop and tablet. Open this link on a
			wider screen to step inside.
		</p>
	</div>
</main>

<style>
	.notice {
		min-height: 100svh;
		display: grid;
		place-items: center;
		padding: var(--space-5);
		background: linear-gradient(160deg, var(--color-liquid-3), var(--color-bg) 70%);
	}

	.card {
		max-width: 520px;
		padding: var(--space-7) var(--space-6);
		text-align: center;
		background: var(--glass-surface);
		border: 1px solid var(--glass-edge);
		border-radius: var(--radius-card);
		box-shadow: var(--shadow-md);
		backdrop-filter: blur(var(--glass-blur));
	}

	.logo {
		display: inline-grid;
		place-items: center;
		height: 36px;
		padding: 0 var(--space-4);
		border-radius: var(--radius-pill);
		background: var(--glass-active);
		border: 1px solid var(--glass-edge);
		box-shadow: var(--shadow-sm);
		color: var(--color-ink);
		font-weight: 700;
		font-size: var(--text-ui);
	}

	h1 {
		margin: var(--space-5) 0 var(--space-3);
		color: var(--color-ink);
		font-size: var(--text-display);
		line-height: var(--leading-display);
		letter-spacing: var(--tracking-display);
		font-weight: 600;
	}

	p {
		margin: 0;
		font-size: var(--text-body);
	}
</style>
