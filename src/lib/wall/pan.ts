// Sürükleme + atalet. Zaman ms, konum px. friction: 16ms başına hız çarpanı.

const VELOCITY_WINDOW_MS = 80;
const CLICK_THRESHOLD_PX = 5;
const FRAME_MS = 16;

interface Sample {
	x: number;
	y: number;
	t: number;
}

export class PanController {
	offsetX = 0;
	offsetY = 0;
	#dragging = false;
	#friction: number;
	#vx = 0; // px / 16ms
	#vy = 0;
	#last: Sample = { x: 0, y: 0, t: 0 };
	#start = { x: 0, y: 0 };
	#maxDistance = 0;
	#samples: Sample[] = [];

	constructor(opts: { friction: number }) {
		this.#friction = opts.friction;
	}

	get dragging(): boolean {
		return this.#dragging;
	}

	down(x: number, y: number, t: number): void {
		this.#dragging = true;
		this.#vx = this.#vy = 0;
		this.#last = { x, y, t };
		this.#start = { x, y };
		this.#maxDistance = 0;
		this.#samples = [{ x, y, t }];
	}

	move(x: number, y: number, t: number): void {
		if (!this.#dragging) return;
		this.offsetX += x - this.#last.x;
		this.offsetY += y - this.#last.y;
		this.#last = { x, y, t };
		this.#maxDistance = Math.max(
			this.#maxDistance,
			Math.hypot(x - this.#start.x, y - this.#start.y)
		);
		this.#samples.push({ x, y, t });
		while (this.#samples.length > 2 && t - this.#samples[0].t > VELOCITY_WINDOW_MS)
			this.#samples.shift();
	}

	up(t: number): { wasClick: boolean } {
		if (!this.#dragging) return { wasClick: false };
		this.#dragging = false;
		const first = this.#samples[0];
		const dt = Math.max(1, this.#last.t - first.t);
		const stale = t - this.#last.t > VELOCITY_WINDOW_MS;
		if (this.#friction > 0 && !stale) {
			this.#vx = ((this.#last.x - first.x) / dt) * FRAME_MS;
			this.#vy = ((this.#last.y - first.y) / dt) * FRAME_MS;
		} else {
			this.#vx = this.#vy = 0;
		}
		return { wasClick: this.#maxDistance < CLICK_THRESHOLD_PX };
	}

	/** Basış iptal edildi (pointercancel / capture kaybı): tıklama yok, atalet yok. */
	cancel(): void {
		this.#dragging = false;
		this.#vx = this.#vy = 0;
	}

	nudge(dx: number, dy: number): void {
		this.offsetX += dx;
		this.offsetY += dy;
	}

	step(dtMs: number): void {
		if (this.#dragging) return;
		if (this.#vx === 0 && this.#vy === 0) return;
		const k = dtMs / FRAME_MS;
		this.offsetX += this.#vx * k;
		this.offsetY += this.#vy * k;
		const decay = Math.pow(this.#friction, k);
		this.#vx *= decay;
		this.#vy *= decay;
		if (Math.abs(this.#vx) < 0.001 && Math.abs(this.#vy) < 0.001) this.#vx = this.#vy = 0;
	}
}
