import { expect, test } from 'vitest';
import { isInView, pickPlaying, shouldRender, textureSourceFor } from './playback';

test('pickPlaying keeps the n videos nearest the center, without duplicates', () => {
	const slots = Array.from({ length: 10 }, (_, i) => ({ videoIndex: i, x: i * 100, y: 0 }));
	slots.push({ videoIndex: 0, x: 5, y: 0 });
	const result = pickPlaying(slots, 8);
	expect(result.size).toBe(8);
	expect([...result]).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
});

test('pickPlaying returns fewer when there are fewer unique videos', () => {
	const slots = [
		{ videoIndex: 3, x: 0, y: 0 },
		{ videoIndex: 3, x: 10, y: 0 }
	];
	expect(pickPlaying(slots, 8)).toEqual(new Set([3]));
});

test('shouldRender only when the page is visible and the wall is in view', () => {
	expect(shouldRender({ pageVisible: false, inView: true })).toBe(false);
	expect(shouldRender({ pageVisible: true, inView: false })).toBe(false);
	expect(shouldRender({ pageVisible: true, inView: true })).toBe(true);
});

test('textureSourceFor falls back from video to poster to color', () => {
	expect(textureSourceFor({ videoReady: true, posterReady: true, reducedMotion: false })).toBe(
		'video'
	);
	expect(textureSourceFor({ videoReady: false, posterReady: true, reducedMotion: false })).toBe(
		'poster'
	);
	expect(textureSourceFor({ videoReady: true, posterReady: true, reducedMotion: true })).toBe(
		'poster'
	);
	expect(textureSourceFor({ videoReady: false, posterReady: false, reducedMotion: false })).toBe(
		'color'
	);
	expect(textureSourceFor({ videoReady: true, posterReady: false, reducedMotion: true })).toBe(
		'color'
	);
});

test('isInView ignores zero-area edge contact', () => {
	expect(isInView({ isIntersecting: true, intersectionRatio: 0 })).toBe(false);
	expect(isInView({ isIntersecting: true, intersectionRatio: 0.2 })).toBe(true);
	expect(isInView({ isIntersecting: false, intersectionRatio: 0 })).toBe(false);
});
