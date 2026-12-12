import { expect, test } from 'vitest';
import { wallKeyAction } from './keys';

test('Enter and Space open the tile at the center', () => {
	expect(wallKeyAction('Enter', 100)).toEqual({ type: 'open' });
	expect(wallKeyAction(' ', 100)).toEqual({ type: 'open' });
});

test('arrow keys nudge by one tile step', () => {
	expect(wallKeyAction('ArrowLeft', 100)).toEqual({ type: 'nudge', dx: 100, dy: 0 });
	expect(wallKeyAction('ArrowRight', 100)).toEqual({ type: 'nudge', dx: -100, dy: 0 });
	expect(wallKeyAction('ArrowUp', 100)).toEqual({ type: 'nudge', dx: 0, dy: 100 });
	expect(wallKeyAction('ArrowDown', 100)).toEqual({ type: 'nudge', dx: 0, dy: -100 });
});

test('other keys do nothing', () => {
	expect(wallKeyAction('a', 100)).toBeNull();
	expect(wallKeyAction('Tab', 100)).toBeNull();
});
