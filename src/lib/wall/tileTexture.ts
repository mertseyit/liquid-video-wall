import type { Video } from '#lib/data/videos.ts';
import { colors, fonts } from '#lib/styles/tokens.ts';

let fontsReady: Promise<unknown> | null = null;

function loadFonts(): Promise<unknown> {
	fontsReady ??= Promise.all([
		document.fonts.load(`500 32px "${fonts.sans}"`),
		document.fonts.load(`400 12px "${fonts.mono}"`)
	]);
	return fontsReady;
}

/** Karo üstündeki metinler (etiketler, başlık, alt yazı); şeffaf zeminli canvas. */
export async function createLabelCanvas(
	video: Video,
	w: number,
	h: number,
	dpr: number
): Promise<HTMLCanvasElement> {
	await loadFonts();
	const canvas = document.createElement('canvas');
	canvas.width = Math.round(w * dpr);
	canvas.height = Math.round(h * dpr);
	const ctx = canvas.getContext('2d');
	if (!ctx) return canvas;
	ctx.scale(dpr, dpr);

	const pad = w * 0.065;
	const mono = Math.max(9, h * 0.034);
	ctx.fillStyle = colors.white;
	ctx.textBaseline = 'top';

	// Üst etiketler
	ctx.font = `400 ${mono}px "${fonts.mono}"`;
	ctx.letterSpacing = `${mono * 0.14}px`;
	ctx.globalAlpha = 0.8;
	ctx.textAlign = 'left';
	ctx.fillText(`${video.code} · ${video.category.toUpperCase()}`, pad, pad * 0.8);
	ctx.textAlign = 'right';
	ctx.fillText(`SELECTED · ${video.year}`, w - pad, pad * 0.8);

	// Başlık + alt yazı
	ctx.letterSpacing = '0px';
	ctx.textAlign = 'left';
	ctx.textBaseline = 'alphabetic';
	const title = h * 0.11;
	const sub = h * 0.042;
	ctx.globalAlpha = 1;
	ctx.font = `500 ${title}px "${fonts.sans}"`;
	ctx.letterSpacing = `${-title * 0.02}px`;
	ctx.fillText(video.title, pad, h - pad - sub * 1.7);
	ctx.letterSpacing = '0px';
	ctx.globalAlpha = 0.75;
	ctx.font = `400 ${sub}px "${fonts.sans}"`;
	ctx.fillText(video.subtitle, pad, h - pad);
	ctx.globalAlpha = 1;
	return canvas;
}
