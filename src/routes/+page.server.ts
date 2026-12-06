import { getLibrary } from '#lib/library.server.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => ({ games: await getLibrary() });
