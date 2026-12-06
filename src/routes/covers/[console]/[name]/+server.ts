import { error } from '@sveltejs/kit';
import { join, parse, resolve, sep } from 'node:path';
import { consoles } from '#lib/library.ts';
import { COVER_EXTENSIONS, romsDir } from '#lib/library.server.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params }) => {
	const root = resolve(romsDir());
	const path = resolve(join(root, params.console, params.name));

	if (
		!consoles.some((item) => item.id === params.console) ||
		!COVER_EXTENSIONS.includes(parse(path).ext.toLowerCase()) ||
		!path.startsWith(join(root, params.console) + sep)
	) error(404);

	const file = Bun.file(path);
	if (!(await file.exists())) error(404);
	return new Response(file, { headers: { 'cache-control': 'no-cache' } });
};
