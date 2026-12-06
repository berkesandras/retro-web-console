import { afterAll, beforeAll, expect, test } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gameFilePath, getLibrary } from './library.server.ts';
import { formatSize, shortName } from './library.ts';

let root: string;

beforeAll(async () => {
	root = await mkdtemp(join(tmpdir(), 'roms-'));
	await mkdir(join(root, 'snes'));
	await mkdir(join(root, 'gb'));
	await mkdir(join(root, 'unknown'));
	await writeFile(join(root, 'snes', 'Cloudbound.sfc'), new Uint8Array(2048));
	await writeFile(join(root, 'snes', 'Cloudbound.png'), 'img');
	await writeFile(join(root, 'snes', '.hidden.sfc'), 'x');
	await writeFile(join(root, 'gb', 'Dr. Mario.gb'), new Uint8Array(10));
	await writeFile(join(root, 'unknown', 'Nope.rom'), 'x');
	await writeFile(join(root, 'stray.sfc'), 'x');
});

afterAll(() => rm(root, { recursive: true, force: true }));

test('reads console folders, titles, sizes and sidecar covers', async () => {
	expect(await getLibrary(root)).toEqual([
		{ id: 'snes/Cloudbound.sfc', title: 'Cloudbound', console: 'snes', file: 'Cloudbound.sfc', size: 2048, cover: '/covers/snes/Cloudbound.png' },
		{ id: 'gb/Dr. Mario.gb', title: 'Dr. Mario', console: 'gb', file: 'Dr. Mario.gb', size: 10, cover: null }
	]);
});

test('a missing folder is an empty library', async () => {
	expect(await getLibrary(join(root, 'nope'))).toEqual([]);
});

test('formatSize', () => {
	expect(formatSize(10)).toBe('10 B');
	expect(formatSize(2048)).toBe('2.0 KB');
	expect(formatSize(5 * 1024 * 1024)).toBe('5.0 MB');
});

test('gameFilePath only resolves game files directly inside their console folder', () => {
	expect(gameFilePath('snes', 'Cloudbound.sfc', root)).toBe(join(root, 'snes', 'Cloudbound.sfc'));
	expect(gameFilePath('snes', '../gb/Dr. Mario.gb', root)).toBeNull();
	expect(gameFilePath('snes', 'sub/Cloudbound.sfc', root)).toBeNull();
	expect(gameFilePath('snes', '.hidden.sfc', root)).toBeNull();
	expect(gameFilePath('snes', 'Cloudbound.png', root)).toBeNull();
	expect(gameFilePath('snes', '', root)).toBeNull();
});

test('shortName drops the trailing abbreviation', () => {
	expect(shortName({ name: 'Super Nintendo (SNES)' })).toBe('Super Nintendo');
	expect(shortName({ name: 'Game Boy Advance' })).toBe('Game Boy Advance');
});
