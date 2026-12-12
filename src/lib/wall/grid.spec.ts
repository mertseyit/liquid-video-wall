import { describe, expect, test } from 'vitest';
import { makeGridConfig, tileAt, videoIndexFor, wrapTiles, type TileSlot } from './grid';

const cfg = makeGridConfig(1440, 900);
const stepX = cfg.tileW + cfg.gap;
const stepY = cfg.tileH + cfg.gap;

const key = (s: TileSlot) => `${s.x.toFixed(6)},${s.y.toFixed(6)}`;

describe('makeGridConfig', () => {
	test('tile is 4:3 with gap 6% of width, pool rows even', () => {
		expect(cfg.tileW).toBeCloseTo(1440 * 0.27);
		expect(cfg.tileH).toBeCloseTo(cfg.tileW * 0.75);
		expect(cfg.gap).toBeCloseTo(cfg.tileW * 0.06);
		expect(cfg.poolRows % 2).toBe(0);
	});

	test('pool covers the viewport plus one ring', () => {
		expect(cfg.poolCols * stepX).toBeGreaterThanOrEqual(1440 + 2 * stepX);
		expect(cfg.poolRows * stepY).toBeGreaterThanOrEqual(900 + 2 * stepY);
	});
});

describe('wrapTiles', () => {
	test('returns exactly poolCols * poolRows slots', () => {
		expect(wrapTiles(0, 0, cfg).length).toBe(cfg.poolCols * cfg.poolRows);
	});

	test('tile (0,0) sits at the view center when offset is zero', () => {
		const s = wrapTiles(0, 0, cfg).find((t) => t.col === 0 && t.row === 0);
		expect(s?.x).toBe(0);
		expect(s?.y).toBe(0);
	});

	test('odd rows are shifted right by half a step', () => {
		const slots = wrapTiles(0, 0, cfg);
		const a = slots.find((t) => t.col === 0 && t.row === 0)!;
		const b = slots.find((t) => t.col === 0 && t.row === 1)!;
		expect(b.x - a.x).toBeCloseTo(stepX / 2);
		expect(b.y - a.y).toBeCloseTo(-stepY);
	});

	test('very large offsets keep the exact layout', () => {
		const big = 1e6;
		const periodX = stepX * cfg.poolCols;
		const a = wrapTiles(big, -big, cfg).map(key).sort();
		const b = wrapTiles(big % periodX, -big % (stepY * cfg.poolRows), cfg)
			.map(key)
			.sort();
		expect(a).toEqual(b);
	});
});

describe('tileAt', () => {
	test('finds tile (0,0) at the center', () => {
		expect(tileAt(0, 0, 0, 0, cfg)).toEqual({ col: 0, row: 0 });
	});

	test('returns null inside a horizontal gap', () => {
		expect(tileAt(cfg.tileW / 2 + cfg.gap / 2, 0, 0, 0, cfg)).toBeNull();
	});

	test('accounts for the pan offset', () => {
		expect(tileAt(stepX, 0, stepX, 0, cfg)).toEqual({ col: 0, row: 0 });
	});
});

describe('videoIndexFor', () => {
	test('stays within range for negative coordinates', () => {
		const i = videoIndexFor(-7, -3, 12);
		expect(i).toBeGreaterThanOrEqual(0);
		expect(i).toBeLessThan(12);
	});

	test('no neighbouring tiles share a video', () => {
		const offsets = [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[-1, 1],
			[-1, -1],
			[1, 1],
			[1, -1]
		];
		for (let c = -20; c <= 20; c++)
			for (let r = -20; r <= 20; r++)
				for (const [dc, dr] of offsets)
					expect(videoIndexFor(c, r, 12)).not.toBe(videoIndexFor(c + dc, r + dr, 12));
	});
});
