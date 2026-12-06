<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Icon from '#lib/Icon.svelte';
	import { consoles, formatSize, shortName, type Game } from '#lib/library.ts';
	import type { PageProps } from './$types';

	/** Games shown on a shelf of the home page, by cover shape. */
	const shelfSizes = { portrait: 7, wide: 5 };

	let { data }: PageProps = $props();

	let query = $state('');

	const spotlight = $derived(data.games.find((item) => item.cover) ?? data.games[0]);
	/** Two more games with a cover from the spotlight's console, shown beside it. */
	const neighbours = $derived(
		data.games.filter((item) => item.cover && item.console === spotlight?.console && item.id !== spotlight.id).slice(0, 2)
	);
	const platform = $derived(consoles.find((item) => item.id === page.url.searchParams.get('platform')));
	const search = $derived(query.trim().toLowerCase());
	const matches = $derived(data.games.filter((item) => item.title.toLowerCase().includes(search)));
	const platformGames = $derived(matches.filter((item) => item.console === platform?.id));
	const shelves = $derived(
		consoles
			.map((item) => ({ system: item, games: matches.filter((entry) => entry.console === item.id) }))
			.filter((shelf) => shelf.games.length > 0)
	);
	const menu = $derived(consoles.filter((item) => data.games.some((game) => game.console === item.id)));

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

	function platformHref(id: string) {
		return resolve('/') + '?platform=' + id;
	}
</script>

<svelte:head>
	<title>{platform ? `${shortName(platform)} · ` : ''}Retro Console</title>
	<meta name="description" content="Browse your retro game library by console." />
</svelte:head>

{#snippet art(item: Game)}
	{#if item.cover}
		<img src={item.cover} alt="" draggable="false" loading="lazy" decoding="async" />
	{:else}
		<span class="placeholder" style:--platform-color={getSystem(item).color} aria-hidden="true">{getSystem(item).code}</span>
	{/if}
{/snippet}

{#snippet tile(item: Game)}
	<a class="tile" href={playHref(item)} data-sveltekit-reload>
		<span class="tile-art">{@render art(item)}</span>
		<span class="tile-text">
			<strong>{item.title}</strong>
			<small>{getSystem(item).code} <span aria-hidden="true">·</span> {formatSize(item.size)}</small>
		</span>
	</a>
{/snippet}

<main>
	<header class="masthead">
		<nav class="library-nav" aria-label="Game library">
			<a href={resolve('/')} aria-current={platform ? undefined : 'page'}>Browse</a>
			{#each menu as item (item.id)}
				<a href={platformHref(item.id)} aria-current={platform?.id === item.id ? 'page' : undefined}>{shortName(item)}</a>
			{/each}
		</nav>
		<label class="search">
			<Icon name="search" size={16} />
			<input type="search" bind:value={query} aria-label="Search games" placeholder="Search games" />
		</label>
	</header>

	{#if !data.games.length}
		<section class="empty" aria-label="Empty library">
			<h1>Your library is empty</h1>
			<p>Drop ROMs into <code>roms/&lt;console&gt;/</code>, for example <code>roms/snes/cloudbound.sfc</code>. Add <code>cloudbound.png</code> next to it for a cover.</p>
		</section>
	{:else if platform}
		<section class="results" aria-labelledby="platform-title">
			<h1 id="platform-title">{shortName(platform)}</h1>
			<p class="result-count" aria-live="polite">{platformGames.length} {platformGames.length === 1 ? 'game' : 'games'}</p>
			{#if platformGames.length}
				<div class="tiles" data-art={platform.art}>
					{#each platformGames as item (item.id)}{@render tile(item)}{/each}
				</div>
			{:else}
				<p class="no-results">No games on this platform match your search.</p>
			{/if}
		</section>
	{:else}
		{#if !search && spotlight}
			<section class="collector" aria-label="Featured game">
				<div class="feature-copy">
					<p class="feature-label">Featured on {shortName(getSystem(spotlight))}</p>
					<h1 class:long={spotlight.title.length > 26}>{spotlight.title}</h1>
					<p class="feature-meta">{getSystem(spotlight).media} <span aria-hidden="true">·</span> {formatSize(spotlight.size)}</p>
					<div class="actions">
						<a class="play" href={playHref(spotlight)} data-sveltekit-reload aria-label={'Play ' + spotlight.title}><Icon name="play" size={14} /> Play game</a>
					</div>
				</div>
				<div class="cover-fan" data-art={getSystem(spotlight).art} aria-hidden="true">
					{#each neighbours as item, index (item.id)}
						<span class={['fan-art', index === 0 ? 'left' : 'right']}>{@render art(item)}</span>
					{/each}
					<span class="fan-art center">{@render art(spotlight)}</span>
				</div>
			</section>
		{/if}

		<div class={['shelves', { searching: Boolean(search) }]}>
			{#if search}<h1 class="results-heading">Search results</h1>{/if}
			{#each shelves as shelf (shelf.system.id)}
				<section class="shelf" aria-labelledby={'shelf-' + shelf.system.id}>
					<div class="shelf-heading">
						<h2 id={'shelf-' + shelf.system.id}>{shortName(shelf.system)}</h2>
						<a class="browse-link" href={platformHref(shelf.system.id)} aria-label={'All games for ' + shortName(shelf.system)}>View all <Icon name="chevron" size={14} /></a>
					</div>
					<div class="tiles" data-art={shelf.system.art}>
						{#each search ? shelf.games : shelf.games.slice(0, shelfSizes[shelf.system.art]) as item (item.id)}{@render tile(item)}{/each}
					</div>
				</section>
			{:else}
				<p class="no-results">No games match your search.</p>
			{/each}
		</div>
	{/if}
</main>
