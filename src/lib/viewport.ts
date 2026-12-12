/** Bu genişliğin altında site yüklenmez, sadece dar ekran uyarısı gösterilir. */
export const MIN_WIDTH = 900;

export function isWideScreen(width: number): boolean {
	return width >= MIN_WIDTH;
}

/**
 * Genişlik bilinmiyorken (SSR / hidrasyon) site gizli olarak çizilir: HTML'de içerik olur,
 * ama yanlış görünüm yanıp sönmez. Bilinince site ya da dar ekran uyarısı.
 */
export function gateView(width: number | undefined): 'pending' | 'site' | 'notice' {
	if (width === undefined) return 'pending';
	return isWideScreen(width) ? 'site' : 'notice';
}
