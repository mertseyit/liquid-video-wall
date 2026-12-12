<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const links = [
		{ href: '/', label: 'Wall' },
		{ href: '/categories', label: 'Categories' },
		{ href: '/about', label: 'About' }
	] as const;
</script>

<header class="nav">
	<a class="glass logo" href={resolve('/')} aria-label="Refract home">RF</a>

	<nav class="glass group" aria-label="Main">
		{#each links as link (link.href)}
			<a
				href={resolve(link.href)}
				class:active={page.url.pathname === link.href}
				aria-current={page.url.pathname === link.href ? 'page' : undefined}
			>
				{link.label}
			</a>
		{/each}
	</nav>

	<a class="cta" href="#wall">Explore the wall <span aria-hidden="true">→</span></a>
</header>

<style>
	.nav {
		position: fixed;
		top: var(--space-4);
		left: 0;
		right: 0;
		z-index: 10;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		max-width: 1120px;
		margin: 0 auto;
		padding: 0 var(--space-5);
	}

	.glass {
		background: var(--glass-surface);
		box-shadow:
			inset 0 0 0 1px var(--glass-edge),
			var(--shadow-sm);
		backdrop-filter: blur(var(--glass-blur));
		-webkit-backdrop-filter: blur(var(--glass-blur));
		border-radius: var(--radius-pill);
	}

	.logo {
		justify-self: start;
		display: grid;
		place-items: center;
		height: var(--button-height);
		padding: 0 var(--space-5);
		color: var(--color-ink);
		font-weight: 700;
		font-size: var(--text-ui);
		letter-spacing: 0.02em;
	}

	.group {
		display: flex;
		gap: var(--space-1);
		padding: var(--space-1);
	}

	.group a {
		padding: var(--space-2) var(--space-4);
		border-radius: var(--radius-pill);
		font-size: var(--text-ui);
		font-weight: 500;
		color: var(--color-text);
		transition:
			background var(--duration-hover) var(--ease-out),
			color var(--duration-hover) var(--ease-out);
	}

	.group a:hover {
		color: var(--color-ink);
	}

	.group a.active {
		background: var(--glass-active);
		color: var(--color-ink);
		box-shadow: var(--shadow-sm);
	}

	.cta {
		justify-self: end;
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		height: var(--button-height);
		padding: 0 var(--space-5);
		border-radius: var(--radius-pill);
		background: var(--color-ink);
		color: var(--color-white);
		font-size: var(--text-ui);
		font-weight: 600;
		box-shadow: var(--shadow-sm);
	}
</style>
