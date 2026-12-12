import { expect, test } from 'vitest';
import { projectToSphere, raySphereHit, sphereRadiusFor, unprojectFromSphere } from './curve';

test('origin maps to origin', () => {
	expect(projectToSphere(0, 0, 1000)).toEqual([0, 0, 0]);
});

test('points land on the sphere, recede and shrink', () => {
	const R = 1000;
	const [x, y, z] = projectToSphere(300, 0, R);
	expect(Math.hypot(x, y, z + R)).toBeCloseTo(R);
	expect(Math.hypot(x, y)).toBeLessThan(300);
	expect(z).toBeLessThan(0);
});

test('unproject inverts project', () => {
	const [px, py, pz] = projectToSphere(120, -80, 900);
	const [x, y] = unprojectFromSphere(px, py, pz, 900);
	expect(x).toBeCloseTo(120);
	expect(y).toBeCloseTo(-80);
});

test('ray straight down -z hits the sphere apex', () => {
	const hit = raySphereHit([0, 0, 1000], [0, 0, -1], 800);
	expect(hit?.[0]).toBeCloseTo(0);
	expect(hit?.[1]).toBeCloseTo(0);
	expect(hit?.[2]).toBeCloseTo(0);
});

test('ray that misses returns null', () => {
	expect(raySphereHit([5000, 0, 1000], [0, 0, -1], 800)).toBeNull();
});

test('sphere radius scales with viewport width', () => {
	expect(sphereRadiusFor(2000)).toBeCloseTo(2 * sphereRadiusFor(1000));
});
