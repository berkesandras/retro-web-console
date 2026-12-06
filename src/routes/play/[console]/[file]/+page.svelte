<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Icon from '#lib/Icon.svelte';
	import { startEmulator } from '#lib/emulator.ts';
	import { formatSize } from '#lib/library.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	onMount(() => {
		startEmulator({ core: data.system.core, romUrl: data.romUrl, name: data.game.title });
	});
</script>

<svelte:head>
	<title>{data.game.title} · After Hours</title>
</svelte:head>

<main class="play" style:--platform-color={data.system.color}>
	<header class="play-top">
		<!-- Full page load on purpose: the emulator runs outside SvelteKit's router and must be torn down with the page. -->
		<a class="stream-back play-back" href={resolve('/')} data-sveltekit-reload><Icon name="chevron" size={15} /> Library</a>
		<div class="play-title">
			<p class="eyebrow">{data.system.name}</p>
			<h1>{data.game.title}</h1>
		</div>
		<span class="play-size">{formatSize(data.game.size)}</span>
	</header>
	<div id="game" class="play-screen"></div>
</main>

<style>
	.play {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr);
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
	.play-back :global(svg) {
		transform: rotate(180deg);
	}
	.play-title {
		min-width: 0;
		flex: 1;
	}
	.play-title .eyebrow {
		color: var(--platform-color);
	}
	.play-title h1 {
		overflow: hidden;
		font: 800 clamp(20px, 3vw, 30px)/1.1 'Barlow Condensed', sans-serif;
		text-overflow: ellipsis;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.play-size {
		font: 500 11px var(--mono);
		color: var(--muted);
	}
	.play-screen {
		min-height: 0;
	}
</style>
