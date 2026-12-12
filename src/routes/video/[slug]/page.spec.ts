import { isHttpError } from '@sveltejs/kit';
import { expect, test } from 'vitest';
import type { Video } from '#lib/data/videos.ts';
import { load } from './+page';

type LoadArg = Parameters<typeof load>[0];
const call = async (slug: string) =>
	(await load({ params: { slug } } as LoadArg)) as { video: Video };

test('load returns the video for a known slug', async () => {
	const result = await call('blue-hour');
	expect(result.video.code).toBe('RF-07');
});

test('load throws 404 for an unknown slug', async () => {
	let caught: unknown;
	try {
		await call('missing');
	} catch (e) {
		caught = e;
	}
	expect(isHttpError(caught, 404)).toBe(true);
});
