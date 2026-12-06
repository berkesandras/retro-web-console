<script lang="ts">
	const paths = {
		brand: 'M3 5h18v13H3z M6 21h12 M7 14l3-4 3 2 4-4',
		game: 'M6 7h12a3 3 0 0 1 3 2.5l1 6a2 2 0 0 1-3.2 2l-3.3-2.5h-7L5 17.5a2 2 0 0 1-3-2l1-6A3 3 0 0 1 6 7Z M6 11h5 M8.5 8.5v5 M15.5 11h.01 M18.5 12.5h.01',
		upload: 'M12 16V4 M7 9l5-5 5 5 M4 15v5h16v-5',
		search: 'M16 16l4 4 M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
		play: 'm9 5 11 7-11 7z',
		pause: 'M9 5v14 M15 5v14',
		reset: 'M4 10a8 8 0 1 1 1.8 7.3 M4 4v6h6',
		expand: 'M9 4H4v5 M15 4h5v5 M20 15v5h-5 M4 15v5h5',
		display: 'M3 4h18v14H3z M8 21h8 M6 8h12 M6 12h12',
		chevron: 'm9 5 7 7-7 7',
		down: 'm6 9 6 6 6-6',
		disc: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M15 9l3-3 M6 18l3-3',
		close: 'm6 6 12 12 M18 6 6 18',
		keyboard: 'M3 5h18v14H3z M6 9h1 M10 9h1 M14 9h1 M18 9h.01 M6 13h1 M17 13h1 M9 15h6',
		stop: 'M6 6h12v12H6z',
		arrow: 'M4 12h15m-6-6 6 6-6 6',
		terminal: 'm5 7 5 5-5 5m8 0h6'
	};

	let { name, size = 18 }: { name: keyof typeof paths; size?: number } = $props();
</script>

<svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
	<path d={paths[name]} />
</svg>
