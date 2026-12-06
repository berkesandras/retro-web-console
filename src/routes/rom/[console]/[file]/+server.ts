import { error } from '@sveltejs/kit';
import { stat } from 'node:fs/promises';
import { consoles } from '#lib/library.ts';
import { gameFilePath } from '#lib/library.server.ts';
import type { RequestHandler } from './$types';

/** Serves a game file from `roms/<console>/` so the emulator can load it. */
export const GET: RequestHandler = async ({ params }) => {
	const system = consoles.find((item) => item.id === params.console);
	const path = system ? gameFilePath(system.id, params.file) : null;
	const info = path ? await stat(path).catch(() => null) : null;
	if (!path || !info?.isFile()) error(404);

	return new Response(Bun.file(path), {
		headers: { 'content-type': 'application/octet-stream', 'cache-control': 'no-cache' }
	});
};
