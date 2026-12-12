import { colors } from '#lib/styles/tokens.ts';

/**
 * Cam yansımaları için prosedürel equirectangular stüdyo ortamı (u: yatay açı, v: yükseklik).
 * u=0.5 kameranın arkası (+z), u=0.25 sol (-x), u=0.75 sağ (+x); canvas üstü = yukarı.
 * Bulanık ışık kutuları, eğimli pahlarda gerçek camdaki gibi organik parlama şeritleri verir.
 */
export function createEnvCanvas(width = 1024, height = 512): HTMLCanvasElement {
	const c = document.createElement('canvas');
	c.width = width;
	c.height = height;
	const ctx = c.getContext('2d');
	if (!ctx) return c;
	const W = width;
	const H = height;

	// Gökyüzü → ufuk → zemin.
	const g = ctx.createLinearGradient(0, 0, 0, H);
	g.addColorStop(0, colors.white);
	g.addColorStop(0.4, colors.bg);
	g.addColorStop(0.52, colors.textMuted);
	g.addColorStop(0.62, colors.ink);
	g.addColorStop(1, colors.ink);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, W, H);

	const box = (
		x: number,
		y: number,
		w: number,
		h: number,
		color: string,
		alpha: number,
		blur: number
	) => {
		ctx.save();
		ctx.filter = `blur(${blur}px)`;
		ctx.globalAlpha = alpha;
		ctx.fillStyle = color;
		ctx.fillRect((x - w / 2) * W, (y - h / 2) * H, w * W, h * H);
		ctx.restore();
	};

	// Tepede, izleyicinin önünde-üstünde geniş ışık kutusu (üst kenar parlamaları).
	box(0.5, 0.14, 0.34, 0.1, colors.white, 1, 14);
	// Solda uzun dikey pencere (sol kenarda dikey şerit), sağda daha zayıf ikizi.
	box(0.27, 0.4, 0.035, 0.34, colors.white, 1, 6);
	box(0.73, 0.42, 0.03, 0.26, colors.white, 0.7, 6);
	// Arka planda karanlık paneller: kenarlarda koyu cam bandı ve kontrast.
	box(0.5, 0.44, 0.22, 0.12, colors.ink, 0.85, 18);
	box(0.12, 0.3, 0.12, 0.3, colors.ink, 0.5, 24);
	box(0.88, 0.3, 0.12, 0.3, colors.ink, 0.5, 24);
	// Alttan sekme ışığı: alt kenarda ince, zayıf parlama.
	box(0.5, 0.86, 0.4, 0.05, colors.white, 0.35, 12);

	return c;
}
