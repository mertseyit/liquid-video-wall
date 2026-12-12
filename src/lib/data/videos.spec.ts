import { describe, expect, test } from 'vitest';
import { getVideo, videos } from './videos';

describe('videos', () => {
	test('has 12 entries', () => {
		expect(videos.length).toBe(12);
	});

	test('slugs are unique', () => {
		expect(new Set(videos.map((v) => v.slug)).size).toBe(12);
	});

	test('codes run RF-01 to RF-12 in order', () => {
		expect(videos.map((v) => v.code)).toEqual(
			Array.from({ length: 12 }, (_, i) => `RF-${String(i + 1).padStart(2, '0')}`)
		);
	});

	test('src paths point to /videos/<slug>.mp4', () => {
		for (const v of videos) expect(v.src).toMatch(/^\/videos\/[a-z-]+\.mp4$/);
	});

	test('getVideo finds by slug', () => {
		expect(getVideo('low-tide')?.title).toBe('Low Tide');
	});

	test('getVideo returns undefined for unknown slug', () => {
		expect(getVideo('nope')).toBeUndefined();
	});
});
