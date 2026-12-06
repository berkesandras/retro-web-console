import { error } from '@sveltejs/kit';
import { stat } from 'node:fs/promises';
import { parse } from 'node:path';
import { gameFilePath } from '#lib/library.server.ts';
import { consoles } from '#lib/library.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const system = consoles.find((item) => item.id === params.console);
	const path = system ? gameFilePath(system.id, params.file) : null;
	const info = path ? await stat(path).catch(() => null) : null;
	if (!system || !path || !info?.isFile()) error(404, 'Game not found');

	return {
		system,
		game: { title: parse(params.file).name, file: params.file, size: info.size },
		romUrl: `/rom/${system.id}/${encodeURIComponent(params.file)}`
	};
};
