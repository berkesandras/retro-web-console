export const consoles = [
	{ id: 'nes', name: 'Nintendo (NES)', code: 'NES', color: '#ed7768', media: 'Cartridge', core: 'nes', art: 'portrait' },
	{ id: 'snes', name: 'Super Nintendo (SNES)', code: 'SFC', color: '#ac96e5', media: 'Cartridge', core: 'snes', art: 'wide' },
	{ id: 'gb', name: 'Game Boy', code: 'GB', color: '#c4ce8d', media: 'Cartridge', core: 'gb', art: 'portrait' },
	{ id: 'gba', name: 'Game Boy Advance', code: 'GBA', color: '#8295ec', media: 'Cartridge', core: 'gba', art: 'portrait' },
	{ id: 'n64', name: 'Nintendo 64', code: 'N64', color: '#82c6a9', media: 'Cartridge', core: 'n64', art: 'wide' },
	{ id: 'megadrive', name: 'Sega Mega Drive', code: 'MD', color: '#e5a377', media: 'Cartridge', core: 'segaMD', art: 'portrait' },
	{ id: 'genesis', name: 'Sega Genesis', code: 'GEN', color: '#ee8d7e', media: 'Cartridge', core: 'segaMD', art: 'portrait' },
	{ id: 'ps1', name: 'PlayStation (PS1)', code: 'PS1', color: '#97c1db', media: 'Disc', core: 'psx', art: 'wide' },
	{ id: 'atari', name: 'Atari 2600', code: '2600', color: '#eac07f', media: 'Cartridge', core: 'atari2600', art: 'portrait' }
] as const;

type Console = (typeof consoles)[number];

/** The console name without its trailing abbreviation, such as `Nintendo` for `Nintendo (NES)`. */
export function shortName(system: Pick<Console, 'name'>): string {
	return system.name.replace(/\s*\([^)]*\)$/, '');
}

export type ConsoleId = (typeof consoles)[number]['id'];

export type Game = {
	/** `<console>/<file>` */
	id: string;
	/** File name without its extension. */
	title: string;
	console: ConsoleId;
	/** File name inside `roms/<console>/`. */
	file: string;
	/** Size in bytes. */
	size: number;
	/** URL of the sidecar cover image, or null. */
	cover: string | null;
};

export function formatSize(bytes: number): string {
	const units = ['B', 'KB', 'MB', 'GB'];
	let value = bytes;
	let unit = 0;
	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit++;
	}
	return `${unit === 0 ? value : value.toFixed(1)} ${units[unit]}`;
}
