export function pickPlaying(
	slots: { videoIndex: number; x: number; y: number }[],
	n: number
): Set<number> {
	const sorted = [...slots].sort((a, b) => a.x * a.x + a.y * a.y - (b.x * b.x + b.y * b.y));
	const result = new Set<number>();
	for (const s of sorted) {
		if (result.size >= n) break;
		result.add(s.videoIndex);
	}
	return result;
}

export function shouldRender(s: { pageVisible: boolean; inView: boolean }): boolean {
	return s.pageVisible && s.inView;
}

export function textureSourceFor(s: {
	videoReady: boolean;
	posterReady: boolean;
	reducedMotion: boolean;
}): 'video' | 'poster' | 'color' {
	if (s.videoReady && !s.reducedMotion) return 'video';
	if (s.posterReady) return 'poster';
	return 'color';
}

/** IntersectionObserver kenar temasını (sıfır alan) da kesişim sayar; gerçek görünürlük oran > 0. */
export function isInView(entry: { isIntersecting: boolean; intersectionRatio: number }): boolean {
	return entry.isIntersecting && entry.intersectionRatio > 0;
}
