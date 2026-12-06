import { readdir, stat } from 'node:fs/promises';
import { dirname, join, parse, resolve } from 'node:path';
import { consoles, type ConsoleId, type Game } from './library.ts';

export const COVER_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

export const romsDir = () => process.env.ROMS_DIR ?? './roms';

const consoleIds = new Set<string>(consoles.map((item) => item.id));

const isCover = (file: string) => COVER_EXTENSIONS.includes(parse(file).ext.toLowerCase());

async function names(dir: string): Promise<string[]> {
	try {
		return (await readdir(dir)).filter((name) => !name.startsWith('.')).sort();
	} catch {
		return [];
	}
}

async function scanConsole(root: string, id: ConsoleId): Promise<Game[]> {
	const dir = join(root, id);
	const files = await names(dir);
	const covers = new Map<string, string>();
	for (const file of files) {
		const { name } = parse(file);
		if (isCover(file) && !covers.has(name)) covers.set(name, file);
	}

	const games = await Promise.all(
		files
			.filter((file) => !isCover(file))
			.map(async (file): Promise<Game | null> => {
				const info = await stat(join(dir, file)).catch(() => null);
				if (!info?.isFile()) return null;
				const title = parse(file).name;
				const cover = covers.get(title);
				return {
					id: `${id}/${file}`,
					title,
					console: id,
					file,
					size: info.size,
					cover: cover ? `/covers/${id}/${encodeURIComponent(cover)}` : null
				};
			})
	);
	return games.filter((game) => game !== null);
}

/** Reads `<root>/<console>/<file>` fresh on every call. A missing folder is an empty library. */
export async function getLibrary(root = romsDir()): Promise<Game[]> {
	const folders = (await names(root)).filter((name) => consoleIds.has(name)) as ConsoleId[];
	const games = (await Promise.all(folders.map((id) => scanConsole(root, id)))).flat();
	return games.sort((a, b) => a.title.localeCompare(b.title) || a.console.localeCompare(b.console));
}

/**
 * Absolute path of a game file directly inside `<root>/<console>/`, or null for anything else:
 * a path that leaves the console folder, a hidden file, or a cover image.
 */
export function gameFilePath(id: ConsoleId, file: string, root = romsDir()): string | null {
	const dir = resolve(root, id);
	const path = resolve(dir, file);
	if (dirname(path) !== dir || file.startsWith('.') || isCover(file)) return null;
	return path;
}
