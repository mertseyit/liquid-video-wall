export type WallKeyAction = { type: 'open' } | { type: 'nudge'; dx: number; dy: number } | null;

/** Odaklı duvarda bir tuşun ne yapacağı: ok tuşları bir karo adımı kaydırır, Enter/Boşluk ortadaki videoyu açar. */
export function wallKeyAction(key: string, step: number): WallKeyAction {
	switch (key) {
		case 'Enter':
		case ' ':
			return { type: 'open' };
		case 'ArrowLeft':
			return { type: 'nudge', dx: step, dy: 0 };
		case 'ArrowRight':
			return { type: 'nudge', dx: -step, dy: 0 };
		case 'ArrowUp':
			return { type: 'nudge', dx: 0, dy: step };
		case 'ArrowDown':
			return { type: 'nudge', dx: 0, dy: -step };
		default:
			return null;
	}
}
