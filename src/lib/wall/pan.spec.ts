import { expect, test } from 'vitest';
import { PanController } from './pan';

test('dragging moves the offset by the pointer delta', () => {
	const p = new PanController({ friction: 0.92 });
	p.down(0, 0, 0);
	p.move(30, -10, 16);
	expect(p.offsetX).toBe(30);
	expect(p.offsetY).toBe(-10);
	expect(p.dragging).toBe(true);
});

test('a real drag is not a click', () => {
	const p = new PanController({ friction: 0.92 });
	p.down(0, 0, 0);
	p.move(30, -10, 16);
	expect(p.up(32).wasClick).toBe(false);
	expect(p.dragging).toBe(false);
});

test('a press that moves less than 5px is a click', () => {
	const p = new PanController({ friction: 0.92 });
	p.down(0, 0, 0);
	p.move(3, 0, 16);
	expect(p.up(32).wasClick).toBe(true);
});

test('a drag that wanders away and comes back is not a click', () => {
	const p = new PanController({ friction: 0.92 });
	p.down(0, 0, 0);
	p.move(40, 0, 16);
	p.move(1, 0, 32);
	expect(p.up(48).wasClick).toBe(false);
});

test('inertia continues after release and decays', () => {
	const p = new PanController({ friction: 0.92 });
	p.down(0, 0, 0);
	p.move(20, 0, 16);
	p.move(40, 0, 32);
	p.up(33);
	const before = p.offsetX;
	p.step(16);
	expect(p.offsetX).toBeGreaterThan(before);
	let prev = p.offsetX;
	let delta = Infinity;
	for (let i = 0; i < 200; i++) {
		p.step(16);
		delta = Math.abs(p.offsetX - prev);
		prev = p.offsetX;
	}
	expect(delta).toBeLessThan(0.01);
});

test('friction 0 stops immediately on release', () => {
	const p = new PanController({ friction: 0 });
	p.down(0, 0, 0);
	p.move(40, 0, 16);
	p.up(17);
	p.step(16);
	expect(p.offsetX).toBe(40);
});

test('nudge pans without a drag', () => {
	const p = new PanController({ friction: 0.92 });
	p.nudge(-50, 20);
	expect(p.offsetX).toBe(-50);
	expect(p.offsetY).toBe(20);
});

test('cancel ends a press without a click and without inertia', () => {
	const p = new PanController({ friction: 0.92 });
	p.down(0, 0, 0);
	p.move(30, 0, 16);
	p.cancel();
	expect(p.dragging).toBe(false);
	p.step(16);
	expect(p.offsetX).toBe(30);
	expect(p.up(40)).toEqual({ wasClick: false });
});
