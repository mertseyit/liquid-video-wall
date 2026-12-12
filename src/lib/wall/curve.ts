// Düz grid'i, merkezi (0, 0, −R) olan kürenin yüzeyine yay boyu korunarak sarar.
// Kamera +z'de; kenarlara doğru karolar geri kaçar ve küçülür. Vertex shader aynı formülü kullanır.

type Vec3 = [number, number, number];

export function projectToSphere(x: number, y: number, R: number): Vec3 {
	const d = Math.hypot(x, y);
	if (d === 0) return [0, 0, 0];
	const theta = d / R;
	const s = (R * Math.sin(theta)) / d;
	return [x * s, y * s, R * (Math.cos(theta) - 1)];
}

export function unprojectFromSphere(
	px: number,
	py: number,
	pz: number,
	R: number
): [number, number] {
	const rho = Math.hypot(px, py);
	if (rho === 0) return [0, 0];
	const theta = Math.atan2(rho, R + pz);
	const s = (theta * R) / rho;
	return [px * s, py * s];
}

export function sphereRadiusFor(viewportW: number): number {
	return viewportW * 1.25;
}

export function raySphereHit(origin: Vec3, dir: Vec3, R: number): Vec3 | null {
	const len = Math.hypot(dir[0], dir[1], dir[2]);
	const d: Vec3 = [dir[0] / len, dir[1] / len, dir[2] / len];
	// Merkeze göre: o' = origin − (0,0,−R)
	const o: Vec3 = [origin[0], origin[1], origin[2] + R];
	const b = o[0] * d[0] + o[1] * d[1] + o[2] * d[2];
	const c = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - R * R;
	const disc = b * b - c;
	if (disc < 0) return null;
	const t = -b - Math.sqrt(disc);
	if (t < 0) return null;
	return [origin[0] + t * d[0], origin[1] + t * d[1], origin[2] + t * d[2]];
}
