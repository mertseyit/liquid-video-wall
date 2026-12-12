import { error } from '@sveltejs/kit';
import { getVideo, videos } from '#lib/data/videos.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => videos.map((v) => ({ slug: v.slug }));

export const load: PageLoad = ({ params }) => {
	const video = getVideo(params.slug);
	if (!video) error(404, 'Video not found');
	return { video };
};
