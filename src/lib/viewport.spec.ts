import { expect, test } from 'vitest';
import { gateView, isWideScreen, MIN_WIDTH } from './viewport';

test('MIN_WIDTH is 900', () => {
	expect(MIN_WIDTH).toBe(900);
});

test('isWideScreen boundary at 900px', () => {
	expect(isWideScreen(899)).toBe(false);
	expect(isWideScreen(900)).toBe(true);
	expect(isWideScreen(0)).toBe(false);
});

test('gateView renders the site (hidden) until width is known, so SSR HTML has content', () => {
	expect(gateView(undefined)).toBe('pending');
	expect(gateView(899)).toBe('notice');
	expect(gateView(900)).toBe('site');
});
