<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from '#lib/Icon.svelte';
	import { consoles, formatSize, type Game } from '#lib/library.ts';
	import type { PageProps } from './$types';

	const shelfSize = 4;

	let { data }: PageProps = $props();

	let query = $state('');

	const spotlight = $derived(data.games[0]);
	const streamPlatform = $derived(consoles.find((item) => item.id === page.url.searchParams.get('platform')));
	const streamQuery = $derived(query.trim().toLowerCase());
	const streamMatches = $derived(data.games.filter((item) => item.title.toLowerCase().includes(streamQuery)));
	const streamPlatformGames = $derived(streamMatches.filter((item) => item.console === streamPlatform?.id));
	const streamShelves = $derived(
		consoles
			.map((item) => ({ system: item, games: streamMatches.filter((entry) => entry.console === item.id) }))
			.filter((shelf) => shelf.games.length > 0)
	);

	function getSystem(game: Game) {
		return consoles.find((item) => item.id === game.console)!;
	}

	afterNavigate(({ from, to }) => {
		if (from && to && from.url.searchParams.get('platform') !== to.url.searchParams.get('platform')) {
			query = '';
		}
	});

	function playHref(item: Game) {
		return resolve('/play/[console]/[file]', { console: item.console, file: item.file });
	}
</script>

<svelte:head>
	<title>{streamPlatform ? `${streamPlatform.name} · ` : ''}After Hours · Retro Console</title>
	<meta name="description" content="Browse your retro game library by console." />
</svelte:head>

{#snippet art(item: Game)}
	{#if item.cover}
		<img src={item.cover} alt="" draggable="false" />
	{:else}
		<span class="placeholder" style:--platform-color={getSystem(item).color} aria-hidden="true">{getSystem(item).code}</span>
	{/if}
{/snippet}

{#snippet streamTile(item: Game)}
	<a class="stream-tile" href={playHref(item)} data-sveltekit-reload>
		<span class="stream-tile-art">{@render art(item)}</span>
		<strong>{item.title}</strong>
		<small>{getSystem(item).code} <span>·</span> {formatSize(item.size)}</small>
	</a>
{/snippet}

<main>
	<div class="stream-shell">
		<header class="stream-top">
			<a class="stream-brand" href={resolve('/')}><span class="stream-mark" aria-hidden="true"></span> After Hours</a>
			<div class="stream-tools">
				<label class="search">
					<Icon name="search" size={16} />
					<input type="search" bind:value={query} aria-label="Search games" placeholder="Find a game…" />
				</label>
			</div>
		</header>

		{#if !data.games.length}
			<section class="stream-empty" aria-label="Empty library">
				<h1>Your library is empty</h1>
				<p>Drop ROMs into <code>roms/&lt;console&gt;/</code>, for example <code>roms/snes/cloudbound.sfc</code>. Add <code>cloudbound.png</code> next to it for a cover.</p>
			</section>
		{:else if streamPlatform}
			<section class="stream-collection" aria-labelledby="stream-platform-title" style:--platform-color={streamPlatform.color}>
				<a class="stream-back" href={resolve('/')}><Icon name="chevron" size={15} /> All platforms</a>
				<div class="stream-collection-heading">
					<h1 id="stream-platform-title">{streamPlatform.name}</h1>
					<span aria-live="polite">{streamPlatformGames.length} {streamPlatformGames.length === 1 ? 'game' : 'games'}</span>
				</div>
				{#if streamPlatformGames.length}
					<div class="stream-grid">
						{#each streamPlatformGames as item (item.id)}{@render streamTile(item)}{/each}
					</div>
				{:else}
					<p class="no-results">No games on this platform match your search.</p>
				{/if}
			</section>
		{:else}
			{#if !streamQuery && spotlight}
				<section class="stream-hero" aria-label="Spotlight" style:--platform-color={getSystem(spotlight).color}>
					<div class="stream-backdrop">{@render art(spotlight)}</div>
					<div class="stream-feature">
						<p class="eyebrow"><span class="live-dot"></span> IN THE SPOTLIGHT</p>
						<h1>{spotlight.title}</h1>
						<p class="stream-meta"><strong>{getSystem(spotlight).name}</strong><span>{getSystem(spotlight).media}</span><span>{formatSize(spotlight.size)}</span></p>
						<a class="stream-play" href={playHref(spotlight)} data-sveltekit-reload aria-label={'Play ' + spotlight.title}><Icon name="play" size={16} /> Play</a>
					</div>
				</section>
			{/if}

			<div class={['stream-library', { searching: Boolean(streamQuery) }]}>
				{#if streamQuery}<h1 class="stream-results-heading">Search results</h1>{/if}
				{#each streamShelves as shelf (shelf.system.id)}
					<section class="stream-rail" aria-labelledby={'shelf-' + shelf.system.id} style:--platform-color={shelf.system.color}>
						<h2 id={'shelf-' + shelf.system.id}>{shelf.system.name}</h2>
						<div class="stream-shelf-row">
							<div class="stream-tiles">
								{#each (streamQuery ? shelf.games : shelf.games.slice(0, shelfSize)) as item (item.id)}{@render streamTile(item)}{/each}
							</div>
							<a class="stream-all" href={resolve('/') + '?platform=' + shelf.system.id} aria-label={'All games for ' + shelf.system.name}>All games <Icon name="chevron" size={15} /></a>
						</div>
					</section>
				{:else}
					<p class="no-results">No games match your search.</p>
				{/each}
			</div>
		{/if}
	</div>
</main>
