#!/usr/bin/env bun
/**
 * Fetch cover art for the local game library from libretro-thumbnails.
 *
 *   bun run covers            # consoles with a thumbnail repository
 *   bun run covers nes        # just one console
 *   bun run covers nes --force
 *
 * Art is saved next to the ROM as `<title>.png`, the sidecar convention the
 * library already reads. Games that already have a cover are left alone.
 */
import { existsSync } from 'node:fs';
import { readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { consoles, type ConsoleId, type Game } from '../src/lib/library.ts';
import { COVER_EXTENSIONS, getLibrary, romsDir } from '../src/lib/library.server.ts';

const THUMBNAIL_REPOS: Partial<Record<ConsoleId, string>> = {
	nes: 'Nintendo_-_Nintendo_Entertainment_System',
	snes: 'Nintendo_-_Super_Nintendo_Entertainment_System',
	gb: 'Nintendo_-_Game_Boy',
	gba: 'Nintendo_-_Game_Boy_Advance',
	n64: 'Nintendo_-_Nintendo_64',
	megadrive: 'Sega_-_Mega_Drive_-_Genesis',
	genesis: 'Sega_-_Mega_Drive_-_Genesis',
	ps1: 'Sony_-_PlayStation',
	atari: 'Atari_-_2600'
};

const BRANCH = 'master';
const BOXART_DIR = 'Named_Boxarts';
const CONCURRENCY = 8;

/**
 * Some library titles differ from the thumbnail name: shortened subtitles,
 * `&` vs `and`, `MotorCity` vs `Motor City`, a regional re-release, or a
 * filename typo in the source set. These are deliberate, verified matches.
 */
const ALIASES: Record<string, string> = {
	'F15 City War (USA) (v1.0) (Unl)': 'F-15 City War (USA) (v1.0) (Unl)',
	'Uforce Power Games (USA) (Proto 1)': 'U-Force Power Games (USA) (Proto 1)',
	'MotorCity Patrol (USA)': 'Motor City Patrol (USA)',
	'Fire Hawk (USA) (Unl)': 'Firehawk (USA) (Unl)',
	'Rumble Station - 15 in 1 (USA) (Unl)': 'RumbleStation 15 in 1 (199x)(-)',
	'Racermate Challenge II (Europe) (v9.03.128) (Unl)': 'RacerMate - Challenge II v6.02.002 (1995)(RacerMate)(Computrainer)(US)',
	'Wheel of Fortune Starring Vanna White (USA)': 'Wheel of Fortune - Featuring Vanna White (1992-01)(Gametek)(US)',
	'Rod Land featuring Rit and Tam (Europe) (Beta)': 'Rodland featuring Rit and Tam (Europe) (Beta)',
	'Safety Rally (Japan)': 'Yasuda Fire _ Marine - Safety Rally (Japan) (Not For Resale)',
	'Peek-A-Boo Poker (Asia) (Unl)': 'Peek-A-Boo Poker (USA) (Unl)',
	'Legend of the Ghost Lion (USA)': 'Ghost Lion (USA)',
	'Race America (USA)': "Alex DeMeo's Race America (USA)",
	'King of Kings, The (USA) (v1.1) (Unl)': 'King of Kings, The - The Early Years (USA) (v1.1) (Unl)',
	'Dynowarz - Destruction of Spondylus (USA)': 'Dynowarz - The Destruction of Spondylus (USA)',
	'Short Order + Egg-Splode! (USA)': 'Short Order + Eggsplode! (USA)',
	'Thomas the Tank Engine and Friends (USA) (Proto)': 'Thomas the Tank Engine _ Friends (USA) (Proto)',
	'Galaxy 5000 (Europe)': 'Galaxy 5000 - Racing in the 51st Century (Europe)',
	'Pesterminator (USA) (Unl)': 'Pesterminator - The Western Exterminator (USA) (Unl)',
	'AV Dragon Mahjang (Japan) (Unl)': 'Kazama Jun to Asama Yuuko no AV Dragon Mahjong (Japan) (Unl)',
	'Special Tag Team Pro Wrestling (Japan)': 'Tag Team Pro-Wrestling Special (Japan) (Not for Resale)',
	"Nigel Mansell's World Championship Racing (Europe) (En,Fr,De,Es,It)": "Nigel Mansell's World Championship (Europe) (En,Fr,De,Es,It)",
	'Mario Bros. Classic (Europe)': 'Mario Bros. - Classic Serie (1993)(Nintendo)(EU)',
	'Mashin Eiyuu Den Wataru Gaiden (Japan)': 'Majin Eiyuu Den Wataru Gaiden (1990-03-23)(Hudson)(JP)',
	'Ninja Hattori-kun - Ninja wa Syugyou de Gozaru (Japan)': 'Ninja Hattori-kun - Ninja wa Syugyou de Gozaru no Maki (Japan)',
	'Karakuri Kengou Den - Musashi Lord - Karakuri Jin Hashiru (Japan)': 'Karakuri Kengou Den Musashi Lord - Karakuribito Hashiru (Japan)',
	'Matsumoto Tooru no Kabushiki Hisshou Gaku - Vol. 1 (Japan)': 'Matsumoto Tooru no Kabushiki Hisshou Gaku (1988-02-18)(Imagineer)(JP)',
	'Penguin & Seal, The (Asia, Australia) (Unl)': 'Penguin and Seal (1989)(Sachen)(TW)[p][SA-002][NES cart]',
	'Wei Lai Xiao Zi (Asia) (Unl)': 'Wei Lai Xiao Zi - Joy Van Kid (Asia) (En) (Unl)',
	'Qi Wang - Chinese Chess (Asia) (Unl)': 'Qi Wang (199x)(Micro Genius)(AS)[p][MGC-001]',
	'Sheng Huo Lie Zhuan (Asia) (Unl)': 'Sheng Huo Lie Zhuan (199x)(C & E)(TW)[p]',
	'Shui Guo Li (Asia) (Unl)': 'Shui Guo Li (199x)(-)(TW)[p]',
	'Zhen Ben Xi You Ji (Asia) (Unl)': 'Zhen Ben Xi You Ji (1994)(Asder)(TW)[p]',
	'San Guo Zhi - Qun Xiong Zheng Ba (Asia) (Unl)': 'San Guo Zhi - Qun Xiong Zheng Ba (199x)(Asder)(TW)[p]',
	'Gambler Jiko Chuushinha - Mahjong Game (Japan)': 'Gambler Jiko Chuushin Ha - Mahjong Game (1988-11-11)(Asmik)(JP)',
	'Nantettatte!! Baseball Ko-Game Set OB All Star Hen (Japan)': 'Nantettatte!! Baseball + Nantettatte!! Baseball - Ko-Game Cassette - OB All Star Hen (Japan)',
	"Nantettatte!! Baseball Ko-Game Set '91 Kaimakuban (Japan)": "Nantettatte!! Baseball + Nantettatte!! Baseball - Ko-Game Cassette - '91 Kaimaku Hen (Japan)",
	'Olympic I.Q. (Asia) (PAL) (Unl)': 'Olympic I. Q. (1991)(Sachen)(TW)[p][TC-015][NES cart]',
	'Honey Peach - Mei Nv Quan (Asia) (Unl)': 'Honey Peach - Mei Nu Quan (1990)(Sachen)(TW)[p][SA-006]',
	'Pyramid II (Asia) (PAL) (Unl)': 'Pyramid II (1990)(Sachen)(TW)[p][SA-010][NES cart]',
	'Rockball (Asia) (Unl)': 'Rockball (1993)(Sachen)(TW)[p][TC-024]',
	'Silver Eagle (Asia) (PAL) (Unl)': 'Silver Eagle (1993)(Sachen)(TW)[p][NES cart]',
	'Super Pang (Asia) (PAL) (Unl)': 'Super Pang (1991)(Sachen)(TW)[p][TC-021][NES cart]',
	'Super Pang II (Asia) (Unl)': 'Super Pang II (1992)(Sachen)(TW)[p][TC-022]',
	'Poker II (Asia) (Unl)': 'Poker II (1990)(Sachen)(TW)[p][TC-013]',
	'Q Boy (Asia) (Unl)': 'Q Boy (1994)(Sachen)(TW)[p][TC-026]',
	'Tasac (Asia) (Unl)': 'Tasac (1992)(Sachen)(TW)[p][SA-021]',
	'Strategist (Asia) (NTSC) (Unl)': 'Strategist (1991)(Sachen)(TW)[p]',
	'Thunder Warrior (Asia) (Unl)': 'Thunder Warrior (199x)(Micro Genius)(TW)[p]',
	'Wait and See (Russia) (Unl)': 'Wait and See! (1997)(Dragon Co.)(AS)[p][DH1001]',
	'Mahjan Samit Kabukicho Hen (Asia) (Unl)': 'Mahjong Samit - Kabukicho Hen (Japan)',
	'Super Cartridge Ver 1 - 4 in 1 (Asia) (Unl)': 'Super Ver.1 - 4 in 1 (1994)(Sachen)(TW)[p]',
	'Ultimate League Soccer (Italy) (Unl)': 'Ultimate League Soccer (1992)(American Video Entertainment)(US)',
	"Real Player's Pak (Australia) (Unl)": "HES 6-Pak - Real Player's Pak (Australia) (Unl)",
	'Rocman X (Asia) (Unl)': 'Rocman X (199x)(-)(AS)[p]',
	// SNES: title variants, regional romanisation and retail art for prototypes.
	'Akagawa Jirou Majo-tachi no Nemuri (Japan)': 'Akagawa Jirou - Majotachi no Nemuri (Japan)',
	'Arkanoid - Doh It Again (Europe)': 'Arkanoid - Doh It Again (USA)',
	'Battle Dodge Ball - Toukyuu Daigekitotsu! (Japan)': 'Battle Dodge Ball (Japan)',
	'Bazoe! Mahou Sekai (Japan)': 'Ancient Magic - Bazoe! Mahou Sekai (Japan)',
	'Bomber Man B-Daman (Japan)': 'Bomberman B-Daman (Japan)',
	'Dino City (Europe)': 'DinoCity (Europe)',
	'Do-Re-Mi Fantasy - Milon no Dokidoki Daibouken (Japan)': 'DoReMi Fantasy - Milon no Dokidoki Daibouken (Japan)',
	'Gambler Jiko Chuushinha - Mahjong Kouisen (Japan)': 'Gambler Jiko Chuushinha - Mahjong Ooisen (Japan)',
	'International Sensible Soccer - World Champions Limited Edition (Europe) (En,Fr,De,It) (Rev 1)': 'International Sensible Soccer - World Champions (Europe) (En,Fr,De,It) (Rev 1)',
	'King of Rally, The (Japan)': 'King of Rally, The - Paris-Moscow-Beijing (Japan)',
	'Kishin Kourinden Oni (Japan)': 'Kijin Kourinden Oni (Japan)',
	'Matsukata Hiroki no Super Trawling (Japan)': 'Matsukata Hiroki no Super Trolling (Japan)',
	"Michael Andretti's IndyCar Challenge (USA)": "Michael Andretti's Indy Car Challenge (USA)",
	'PowerFest 94 - Super Mario Bros. - The Lost Levels (USA)': 'PowerFest 94 (USA)',
	'Ryuuki Heidan Danzarb (Japan)': 'Ryuukiheidan Dunzarv (Japan)',
	'Shiki Eiyuu Den - Jinryuu Densetsu (Japan)': 'Shiki Eiyuuden (Japan)',
	'Space Invaders (Europe)': 'Space Invaders (USA)',
	'Speed Racer in My Most Dangerous Adventures (USA)': 'Speed Racer (USA)',
	'Super Bomber Man - Panic Bomber W (Japan)': 'Super Bomberman - Panic Bomber W (Japan)',
	'Super Bomber Man 4 (Japan)': 'Super Bomberman 4 (Japan)',
	'Super Bomber Man 5 (Japan)': 'Super Bomberman 5 (Japan)',
	'Super Chase H.Q. (Europe)': 'Super Chase H.Q. (USA)',
	"Super Noah's Ark 3D (USA) (Unl)": "Super 3D Noah's Ark (USA) (Unl)",
	'Super Robot Taisen Gaiden - Masou Kishin - The Lord of Elemental (Japan)': 'Super Robot Taisen Gaiden - Masoukishin - The Lord of Elemental (Japan)',
	'Tottemo! Lucky Man - Lucky Cookie Roulette de Totsugeki!! (Japan)': 'Tottemo! Lucky Man - Lucky Cookie Roulette de Totsugekii (Japan)',
	'World Soccer (Europe)': 'World Soccer (Japan) (En)',
	"Williams Arcade's Greatest Hits (Europe)": "Williams Arcade's Greatest Hits (USA)"
};

/**
 * Thumbnails that exist in the source set but show the wrong box: a shared
 * generic multicart scan, a controller box used for test cartridges, or a
 * mislabelled racing game. A placeholder is better than the wrong game.
 */
const BLOCKED = new Set([
	'HVC Kensa Cassette Controller Test (Japan) (Test Program)',
	'Nintendo World Class Service - Control Deck Test Cartridge (USA) (Test Program)',
	'Nintendo World Class Service - Joystick Test Cartridge (USA) (Test Program)',
	'Nintendo World Class Service - Port Test Cartridge (USA) (Test Program)',
	'Nintendo World Class Service - Power Pad Test Cartridge (USA) (Test Program)',
	'U-Force Test (USA) (Test Program)',
	'Oeka Kids - Anpanman no Hiragana Daisuki (Japan)',
	'Nakajima Satoru - F-1 Hero (Japan)',
	'Incantation (Asia) (Unl) [b]',
	'Chou Hen - Incantation (1989)(Sachen)(TW)[p][TC-009]',
	'Chou Hen - Incantation (1989)(Sachen)(TW)[p][a][TC-009]',
	'Papillon Gals (1989)(Hacker International)(AS)[p]',
	'Papillon Gals (1989)(Hacker International)(AS)[p][b]',
	'Papillon Gals (Japan) (En)',
	'Papillon Gals (Japan) (Unl)',
	"Williams Arcade's Greatest Hits (Europe)",
	'Super Ver.2 - 10 in 1 (1994)(Sachen)(TW)[p]',
	'Super Ver.3 - 8 in 1 (1994)(Sachen)(TW)[p]',
	'Super Ver.4 - 6 in 1 (1994)(Sachen)(TW)[p]',
	'Super Ver.5 - 7 in 1 (1994)(Sachen)(TW)[p]',
	'Super Ver.6 - 6 in 1 (1994)(Sachen)(TW)[p]',
	'Super Ver.7 - 4 in 1 (1994)(Sachen)(TW)[p]',
	'Super Ver.8 - 4 in 1 (1994)(Sachen)(TW)[p]',
	'Super Ver.9 - 3 in 1 (1994)(Sachen)(TW)[p]'
]);

type Artwork = {
	/** Path inside the thumbnail repository, e.g. `Named_Boxarts/Zelda (USA).png`. */
	path: string;
	name: string;
	region: string[] | null;
	clean: boolean;
};

const REGIONS: Record<string, string> = {
	japan: 'JP',
	jp: 'JP',
	usa: 'US',
	us: 'US',
	world: 'WLD',
	europe: 'EU',
	eu: 'EU',
	australia: 'AU',
	au: 'AU',
	asia: 'AS',
	as: 'AS',
	china: 'CN',
	cn: 'CN',
	korea: 'KR',
	kr: 'KR',
	taiwan: 'TW',
	tw: 'TW',
	brazil: 'BR',
	br: 'BR',
	canada: 'CA',
	ca: 'CA',
	france: 'FR',
	fr: 'FR',
	germany: 'DE',
	de: 'DE',
	spain: 'ES',
	es: 'ES',
	italy: 'IT',
	it: 'IT',
	netherlands: 'NL',
	nl: 'NL',
	sweden: 'SE',
	se: 'SE',
	denmark: 'DK',
	dk: 'DK',
	finland: 'FI',
	fi: 'FI',
	norway: 'NO',
	no: 'NO',
	russia: 'RU',
	ru: 'RU',
	'hong kong': 'HK',
	hk: 'HK',
	unknown: '??'
};

const deaccent = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const canonical = (value: string) =>
	deaccent(value).toLowerCase().replace(/&/g, '_').replace(/_/g, '&').replace(/[^a-z0-9]+/g, ' ').trim();
const baseTitle = (value: string) => canonical(value.replace(/\s*\(.*$/, ''));
const dirty = (value: string) => /\[(b|h|p|a|o|t|f|tr|h\d)/i.test(value);

function regionOf(value: string): string[] | null {
	const found: string[] = [];
	for (const match of value.matchAll(/\(([^()]*)\)/g)) {
		for (const part of match[1].split(',')) {
			const region = REGIONS[part.trim().toLowerCase()];
			if (region) found.push(region);
		}
	}
	return found.length ? found : null;
}

function indexArtwork(names: string[]) {
	const exact = new Map<string, Artwork>();
	const canonicalMap = new Map<string, Artwork>();
	const byBase = new Map<string, Artwork[]>();

	for (const name of names) {
		const artwork: Artwork = {
			name,
			path: `${BOXART_DIR}/${name}.png`,
			region: regionOf(name),
			clean: !dirty(name)
		};
		exact.set(name, artwork);

		const key = canonical(name);
		const existing = canonicalMap.get(key);
		if (!existing || (dirty(existing.name) && !dirty(name))) canonicalMap.set(key, artwork);

		const base = baseTitle(name);
		byBase.set(base, [...(byBase.get(base) ?? []), artwork]);
	}

	return { exact, canonicalMap, byBase };
}

/** Pick the closest thumbnail for a library title, or null when nothing is safe. */
function pickArtwork(title: string, index: ReturnType<typeof indexArtwork>): Artwork | null {
	const usable = (artwork: Artwork | undefined) => (artwork && !BLOCKED.has(artwork.name) ? artwork : null);

	const alias = ALIASES[title];
	if (alias) {
		const artwork = usable(index.exact.get(alias));
		if (artwork) return artwork;
	}

	const exact = usable(index.exact.get(title));
	if (exact) return exact;

	const near = usable(index.canonicalMap.get(canonical(title)));
	if (near) return near;

	const region = regionOf(title);
	const candidates = (index.byBase.get(baseTitle(title)) ?? []).filter((artwork) => !BLOCKED.has(artwork.name));
	const compatible = (artwork: Artwork) =>
		Boolean(region && artwork.region && region.some((item) => artwork.region!.includes(item) || item === 'WLD' || artwork.region!.includes('WLD')));

	if (region) {
		const sameRegion = candidates.find((artwork) => compatible(artwork) && artwork.clean);
		if (sameRegion) return sameRegion;
	}

	if (!region || region.includes('??')) {
		const clean = candidates.find((artwork) => artwork.clean);
		if (clean) return clean;
	}

	// One unambiguous title match (a revision or subtitle variant).
	const clean = candidates.filter((artwork) => artwork.clean);
	return clean.length === 1 ? clean[0] : null;
}

async function treeNames(repo: string): Promise<string[]> {
	const headers: Record<string, string> = { accept: 'application/vnd.github+json', 'user-agent': 'retro-console' };
	if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

	const response = await fetch(`https://api.github.com/repos/libretro-thumbnails/${repo}/git/trees/${BRANCH}?recursive=1`, { headers });
	if (!response.ok) throw new Error(`GitHub API ${response.status} for ${repo}: ${await response.text()}`);

	const tree = (await response.json()) as { truncated: boolean; tree: { path: string; type: string }[] };
	if (tree.truncated) throw new Error(`Tree for ${repo} is truncated; cannot index artwork safely.`);

	return tree.tree
		.filter((entry) => entry.type === 'blob' && entry.path.startsWith(`${BOXART_DIR}/`) && entry.path.endsWith('.png'))
		.map((entry) => entry.path.slice(BOXART_DIR.length + 1, -'.png'.length));
}

async function download(url: string, destination: string, depth = 0): Promise<number> {
	let lastError: unknown;
	for (let attempt = 1; attempt <= 3; attempt++) {
		try {
			const response = await fetch(url);
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const bytes = new Uint8Array(await response.arrayBuffer());
			const png = bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
			if (png) {
				await writeFile(destination, bytes);
				return bytes.length;
			}

			// Some entries are symlinks; raw.githubusercontent.com returns the target name as text.
			const target = new TextDecoder().decode(bytes).trim();
			if (depth < 3 && /^[^/\\]+\.png$/i.test(target))
				return download(url.slice(0, url.lastIndexOf('/') + 1) + encodeURIComponent(target), destination, depth + 1);

			throw new Error('response is not a PNG');
		} catch (error) {
			lastError = error;
			if (attempt < 3) await Bun.sleep(400 * attempt);
		}
	}
	throw lastError;
}

const hasCover = (dir: string, title: string) =>
	COVER_EXTENSIONS.some((extension) => existsSync(join(dir, title + extension)));

async function fetchConsole(id: ConsoleId, root: string, games: Game[], force: boolean) {
	const repo = THUMBNAIL_REPOS[id];
	if (!repo) {
		console.log(`\n${id}: no thumbnail repository known, skipping.`);
		return;
	}

	const dir = join(root, id);
	if (!games.length) {
		console.log(`\n${id}: no games.`);
		return;
	}

	console.log(`\n${id}: indexing ${repo}…`);
	const index = indexArtwork(await treeNames(repo));

	const jobs: { game: Game; artwork: Artwork }[] = [];
	const missing: string[] = [];
	for (const game of games) {
		if (!force && hasCover(dir, game.title)) continue;
		const artwork = pickArtwork(game.title, index);
		if (artwork) jobs.push({ game, artwork });
		else missing.push(game.title);
	}

	const already = games.length - jobs.length - missing.length;
	console.log(`${jobs.length} covers to download${already ? `, ${already} already present` : ''}, ${missing.length} without a match.`);

	const total = jobs.length;
	let done = 0;
	let bytes = 0;
	const failures: string[] = [];

	async function worker() {
		for (let job = jobs.shift(); job; job = jobs.shift()) {
			const source = `https://raw.githubusercontent.com/libretro-thumbnails/${repo}/${BRANCH}/${job.artwork.path.split('/').map(encodeURIComponent).join('/')}`;
			try {
				const size = await download(source, join(dir, `${job.game.title}.png`));
				bytes += size;
			} catch (error) {
				failures.push(`${job.game.title} (${error instanceof Error ? error.message : String(error)})`);
			}
			done++;
			if (done % 25 === 0 || done === total) console.log(`  ${done}/${total}`);
		}
	}

	await Promise.all(Array.from({ length: Math.min(CONCURRENCY, total) }, worker));

	console.log(`${id}: ${total - failures.length} covers saved (${(bytes / 1024 / 1024).toFixed(0)} MB).`);
	if (failures.length) console.log(`Failed:\n  ${failures.join('\n  ')}`);
	if (missing.length) {
		const file = join(root, id, '.missing-covers.txt');
		await writeFile(file, missing.sort().join('\n') + '\n');
		console.log(`No artwork found for ${missing.length} games; list written to ${file}.`);
	}
}

const args = process.argv.slice(2);
const force = args.includes('--force');
const requested = args.filter((arg) => !arg.startsWith('--'));
const known = new Set<string>(consoles.map((console) => console.id));
const invalid = requested.filter((id) => !known.has(id));
if (invalid.length) {
	console.error(`Unknown console(s): ${invalid.join(', ')}. Choose from ${[...known].join(', ')}.`);
	process.exit(1);
}

const root = romsDir();
const folders = requested.length ? requested : (await readdir(root).catch(() => [])).filter((name) => known.has(name));
if (!folders.length) {
	console.error(`No game folders found in ${root}. Add ROMs or set ROMS_DIR.`);
	process.exit(1);
}

const library = await getLibrary(root);
for (const id of folders) await fetchConsole(id as ConsoleId, root, library.filter((game) => game.console === id), force);
