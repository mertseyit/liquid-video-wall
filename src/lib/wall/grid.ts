// Sonsuz, yarım karo kaydırmalı grid. Koordinatlar piksel, görünüm merkezine göre, y yukarı.
// Karo (col,row)'un düz düzlemdeki yeri: x = col·stepX + (tek satırsa stepX/2) + offsetX,
// y = −row·stepY + offsetY.

export interface GridConfig {
	tileW: number;
	tileH: number;
	gap: number;
	poolCols: number;
	poolRows: number;
}

export interface TileSlot {
	col: number;
	row: number;
	x: number;
	y: number;
}

export function makeGridConfig(viewportW: number, viewportH: number): GridConfig {
	const tileW = viewportW * 0.27;
	const tileH = tileW * 0.75;
	const gap = tileW * 0.06;
	const stepX = tileW + gap;
	const stepY = tileH + gap;
	const poolCols = Math.ceil(viewportW / stepX) + 3;
	let poolRows = Math.ceil(viewportH / stepY) + 3;
	if (poolRows % 2) poolRows++; // sarmada satır kaydırması korunur
	return { tileW, tileH, gap, poolCols, poolRows };
}

const isOdd = (n: number) => ((n % 2) + 2) % 2 === 1;

export function wrapTiles(offsetX: number, offsetY: number, cfg: GridConfig): TileSlot[] {
	const stepX = cfg.tileW + cfg.gap;
	const stepY = cfg.tileH + cfg.gap;
	// Büyük ofsetlerde hassasiyet kaybını önlemek için ofseti adım katlarına ayır:
	// tam kısım sadece indeksleri, kalan kısım sadece konumları etkiler.
	const shiftCols = Math.round(offsetX / stepX);
	const shiftRows = Math.round(offsetY / stepY);
	const fx = offsetX - shiftCols * stepX;
	const fy = offsetY - shiftRows * stepY;

	const slots: TileSlot[] = [];
	const rowStart = -Math.floor(cfg.poolRows / 2);
	const colStart = -Math.floor(cfg.poolCols / 2);
	for (let j = 0; j < cfg.poolRows; j++) {
		const localRow = rowStart + j;
		const row = localRow + shiftRows;
		const stagger = isOdd(row) ? stepX / 2 : 0;
		const y = -localRow * stepY + fy;
		for (let i = 0; i < cfg.poolCols; i++) {
			const localCol = colStart + i;
			slots.push({
				col: localCol - shiftCols,
				row,
				x: localCol * stepX + stagger + fx,
				y
			});
		}
	}
	return slots;
}

export function tileAt(
	x: number,
	y: number,
	offsetX: number,
	offsetY: number,
	cfg: GridConfig
): { col: number; row: number } | null {
	const stepX = cfg.tileW + cfg.gap;
	const stepY = cfg.tileH + cfg.gap;
	const row = Math.round((offsetY - y) / stepY);
	const ty = -row * stepY + offsetY;
	if (Math.abs(y - ty) > cfg.tileH / 2) return null;
	const stagger = isOdd(row) ? stepX / 2 : 0;
	const col = Math.round((x - offsetX - stagger) / stepX);
	const tx = col * stepX + stagger + offsetX;
	if (Math.abs(x - tx) > cfg.tileW / 2) return null;
	return { col: col + 0, row: row + 0 }; // -0 → 0
}

export function videoIndexFor(col: number, row: number, count: number): number {
	return (((col * 5 + row * 3) % count) + count) % count;
}
