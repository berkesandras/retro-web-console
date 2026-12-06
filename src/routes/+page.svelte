<script lang="ts">
	import Icon from '#lib/Icon.svelte';
	import { consoles, formatSize, type ConsoleId, type Game } from '#lib/library.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let query = $state('');
	let platform = $state<ConsoleId | 'all'>('all');
	let selectedId = $state('');

	const counts = $derived(Object.fromEntries(consoles.map((c) => [c.id, data.games.filter((g) => g.console === c.id).length])));
	const needle = $derived(query.trim().toLowerCase());
	const games = $derived(
		data.games.filter((g) => (platform === 'all' || g.console === platform) && g.title.toLowerCase().includes(needle))
	);
	const selected = $derived(games.find((g) => g.id === selectedId) ?? games[0]);

	const system = (game: Game) => consoles.find((c) => c.id === game.console)!;
</script>

<svelte:head>
	<title>Game Index · Retro Console</title>
	<meta name="description" content="Browse your retro game library by console." />
</svelte:head>

{#snippet cover(game: Game, className: string)}
	{#if game.cover}
		<img class={className} src={game.cover} alt="" draggable="false" />
	{:else}
		<span class={[className, 'placeholder']} style:--platform-color={system(game).color} aria-hidden="true">{system(game).code}</span>
	{/if}
{/snippet}

<main>
	<header class="top">
		<p class="eyebrow"><Icon name="game" size={16} /> RETRO GAME LIBRARY</p>
		<h1>Game Index<span>.</span></h1>
	</header>

	<div class="layout">
		<nav class="panel platforms" aria-label="Platforms">
			<h2>Platforms <span>{consoles.length}</span></h2>
			<button type="button" aria-pressed={platform === 'all'} onclick={() => (platform = 'all')}>
				All consoles <span>{data.games.length}</span>
			</button>
			{#each consoles as item (item.id)}
				<button type="button" style:--platform-color={item.color} aria-pressed={platform === item.id} onclick={() => (platform = item.id)}>
					<i aria-hidden="true"></i>{item.name} <span>{counts[item.id]}</span>
				</button>
			{/each}
		</nav>

		<section class="panel list" aria-label="Games">
			<label class="search">
				<Icon name="search" size={16} />
				<input type="search" bind:value={query} aria-label="Search games" placeholder="Find a game…" />
			</label>

			{#if games.length}
				<ul>
					{#each games as game (game.id)}
						<li>
							<button type="button" class="row" aria-pressed={game.id === selected?.id} onclick={() => (selectedId = game.id)}>
								{@render cover(game, 'thumb')}
								<strong>{game.title}</strong>
								<code style:--platform-color={system(game).color}>{system(game).code}</code>
								<span>{formatSize(game.size)}</span>
							</button>
						</li>
					{/each}
				</ul>
				<p class="count" aria-live="polite">{games.length} {games.length === 1 ? 'game' : 'games'}</p>
			{:else if data.games.length}
				<p class="empty">No games match.</p>
			{:else}
				<p class="empty">Your library is empty. Drop ROMs into <code>roms/&lt;console&gt;/</code>, for example <code>roms/snes/cloudbound.sfc</code>.</p>
			{/if}
		</section>

		{#if selected}
			<aside class="panel detail" aria-label="Selected game">
				<h2>Selected game</h2>
				{@render cover(selected, 'art')}
				<div class="body">
					<p class="eyebrow">{system(selected).name}</p>
					<h2 class="name">{selected.title}</h2>
					<dl>
						<div><dt>Platform</dt><dd>{system(selected).code}</dd></div>
						<div><dt>Media</dt><dd>{system(selected).media}</dd></div>
						<div><dt>Size</dt><dd>{formatSize(selected.size)}</dd></div>
						<div><dt>File</dt><dd class="file">{selected.file}</dd></div>
					</dl>
				</div>
			</aside>
		{/if}
	</div>
</main>
