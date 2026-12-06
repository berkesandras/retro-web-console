<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Icon from '#lib/Icon.svelte';
	import { startEmulator } from '#lib/emulator.ts';
	import { formatSize, shortName } from '#lib/library.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	onMount(() => {
		startEmulator({ core: data.system.core, romUrl: data.romUrl, name: data.game.title });
	});
</script>

<svelte:head>
	<title>{data.game.title} · Retro Console</title>
</svelte:head>

<main class="play" style:--platform-color={data.system.color}>
	<header class="play-top">
		<!-- Full page load on purpose: the emulator runs outside SvelteKit's router and must be torn down with the page. -->
		<a class="back-link" href={resolve('/')} data-sveltekit-reload><Icon name="chevron" size={15} /> Library</a>
		<div class="play-title">
			<p class="play-system">{shortName(data.system)}</p>
			<h1>{data.game.title}</h1>
		</div>
		<span class="play-size">{formatSize(data.game.size)}</span>
	</header>
	<div id="game" class="play-screen"></div>
</main>

<style>
	.play {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto minmax(0, 1fr);
		justify-content: stretch;
		height: 100dvh;
		background: #000;
	}
	.play-top {
		display: flex;
		align-items: center;
		gap: 16px;
		min-width: 0;
		padding: 12px clamp(16px, 4vw, 40px);
		border-bottom: 1px solid var(--line);
		background: var(--background);
	}
	.play-title {
		min-width: 0;
		flex: 1;
	}
	.play-system {
		color: var(--muted);
		font-size: 14px;
		font-weight: 600;
	}
	.play-title h1 {
		overflow: hidden;
		color: var(--ink);
		font: 400 clamp(22px, 3vw, 32px) / 1.1 Georgia, serif;
		letter-spacing: -0.03em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.play-size {
		color: var(--muted);
		font-size: 14px;
		font-weight: 500;
	}
	.play-screen {
		min-height: 0;
	}
</style>
