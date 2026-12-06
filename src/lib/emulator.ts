/** EmulatorJS release used by the player. Pinned so CDN updates do not change the app. */
export const EMULATORJS_VERSION = '4.2.3';
export const EMULATORJS_BASE = `https://cdn.emulatorjs.org/${EMULATORJS_VERSION}`;

export type EmulatorGame = {
	/** EmulatorJS core id, such as `nes`. See `consoles` in library.ts. */
	core: string;
	/** URL the emulator fetches the ROM from. */
	romUrl: string;
	/** Name used for save states and screenshots. */
	name: string;
};

/**
 * Loads EmulatorJS and starts the game in the element with id `game`.
 * EmulatorJS reads its settings from window globals when its loader runs, so call this once per page load.
 * To switch games, load another page.
 */
export function startEmulator(game: EmulatorGame): void {
	Object.assign(window, {
		EJS_player: '#game',
		EJS_core: game.core,
		EJS_gameUrl: game.romUrl,
		EJS_gameName: game.name,
		EJS_pathtodata: `${EMULATORJS_BASE}/data/`,
		EJS_startOnLoaded: true,
		EJS_color: '#efbe6b',
		EJS_backgroundColor: '#211d18'
	});

	const loader = document.createElement('script');
	loader.src = `${EMULATORJS_BASE}/data/loader.js`;
	document.body.append(loader);
}
