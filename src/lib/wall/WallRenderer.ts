import * as THREE from 'three';
import type { Video } from '#lib/data/videos.ts';
import { colors } from '#lib/styles/tokens.ts';
import { raySphereHit, sphereRadiusFor, unprojectFromSphere } from './curve.ts';
import { makeGridConfig, tileAt, videoIndexFor, wrapTiles, type GridConfig } from './grid.ts';
import { pickPlaying } from './playback.ts';
import { tileFragment, tileVertex } from './shaders.ts';
import { createEnvCanvas } from './envMap.ts';
import { createLabelCanvas } from './tileTexture.ts';
import { VideoPool } from './VideoPool.ts';

const FOV = 35;
const MAX_THETA = 1.35; // rad; daha uzaktaki karolar çizilmez
const SHADOW_PAD = 0.14; // karo yüksekliğinin oranı
const DEGRADE_FRAME_MS = 20;
const DEGRADE_WINDOW_MS = 2000;

/** Görsel ince ayar sabitleri (karo genişliğine oranla). */
const LOOK = {
	radius: 0.12,
	bevel: 0.11,
	bevelPower: 2.4,
	thickness: 0.08,
	dome: 0.1,
	faceVeil: 0.1,
	refract: 1,
	ior: 1.5,
	dispersion: 0.015,
	envIntensity: 1.4
};

interface TileMesh {
	mesh: THREE.Mesh;
	material: THREE.ShaderMaterial;
	key: string;
	hover: number;
}

export interface WallRendererOptions {
	canvas: HTMLCanvasElement;
	videos: Video[];
	reducedMotion: boolean;
	/** Her kareden önce, geçen süre (ms) ile çağrılır; sürükleme/atalet buradan ilerletilir. */
	onFrame?: (dtMs: number) => void;
}

export class WallRenderer {
	#opts: WallRendererOptions;
	#renderer: THREE.WebGLRenderer;
	#scene = new THREE.Scene();
	#camera = new THREE.PerspectiveCamera(FOV, 1, 1, 10000);
	#geometry = new THREE.PlaneGeometry(1, 1, 16, 12);
	#pool: VideoPool;
	#tiles: TileMesh[] = [];
	#labels: THREE.CanvasTexture[] = [];
	#env = new THREE.CanvasTexture(createEnvCanvas());
	#labelVersion = 0;
	#cfg: GridConfig = makeGridConfig(1, 1);
	#R = 1;
	#cssW = 1;
	#cssH = 1;
	#dpr = 1;
	#offsetX = 0;
	#offsetY = 0;
	#hoverKey: string | null = null;
	#active = false;
	#raf = 0;
	#last = 0;
	#playCount = 8;
	#frameSamples: number[] = [];
	#sampleStart = 0;
	#degradeStep = 0;
	#warmedUp = false;
	#raycaster = new THREE.Raycaster();

	constructor(opts: WallRendererOptions) {
		this.#opts = opts;
		this.#renderer = new THREE.WebGLRenderer({
			canvas: opts.canvas,
			antialias: true,
			alpha: true
		});
		this.#renderer.setClearColor(0x000000, 0);
		this.#renderer.outputColorSpace = THREE.SRGBColorSpace;
		this.#pool = new VideoPool(opts.videos, opts.reducedMotion);
		this.#env.colorSpace = THREE.SRGBColorSpace;
		this.#labels = opts.videos.map(() => new THREE.CanvasTexture(document.createElement('canvas')));
	}

	resize(cssW: number, cssH: number, dpr: number): void {
		this.#cssW = Math.max(1, cssW);
		this.#cssH = Math.max(1, cssH);
		this.#dpr = Math.min(dpr, this.#degradeStep >= 2 ? 1.5 : 2);
		this.#renderer.setPixelRatio(this.#dpr);
		this.#renderer.setSize(this.#cssW, this.#cssH, false);

		this.#camera.aspect = this.#cssW / this.#cssH;
		// z=0 düzlemi, merkezde 1 CSS px = 1 birim olacak şekilde.
		this.#camera.position.set(0, 0, this.#cssH / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
		this.#camera.far = this.#camera.position.z + this.#cssW * 4;
		this.#camera.updateProjectionMatrix();

		this.#cfg = makeGridConfig(this.#cssW, this.#cssH);
		this.#R = sphereRadiusFor(this.#cssW);
		this.#ensureTiles();
		void this.#rebuildLabels();
		if (!this.#active) this.#render(0);
	}

	setOffset(x: number, y: number): void {
		this.#offsetX = x;
		this.#offsetY = y;
	}

	setPointer(clientX: number, clientY: number): void {
		const t = this.#tileUnder(clientX, clientY);
		this.#hoverKey = t ? `${t.col},${t.row}` : null;
	}

	clearPointer(): void {
		this.#hoverKey = null;
	}

	pick(clientX: number, clientY: number): string | null {
		const t = this.#tileUnder(clientX, clientY);
		if (!t) return null;
		return this.#opts.videos[videoIndexFor(t.col, t.row, this.#opts.videos.length)].slug;
	}

	setActive(active: boolean): void {
		if (active === this.#active) return;
		this.#active = active;
		cancelAnimationFrame(this.#raf);
		if (active) {
			this.#last = performance.now();
			this.#sampleStart = this.#last;
			this.#frameSamples = [];
			this.#raf = requestAnimationFrame(this.#frame);
		} else {
			this.#pool.pauseAll();
		}
	}

	dispose(): void {
		this.setActive(false);
		for (const t of this.#tiles) t.material.dispose();
		for (const l of this.#labels) l.dispose();
		this.#env.dispose();
		this.#geometry.dispose();
		this.#pool.dispose();
		this.#renderer.dispose();
	}

	#frame = (now: number) => {
		const dt = Math.min(64, now - this.#last);
		this.#last = now;
		this.#opts.onFrame?.(dt);
		this.#render(dt);
		this.#trackPerformance(now, dt);
		if (this.#active) this.#raf = requestAnimationFrame(this.#frame);
	};

	#trackPerformance(now: number, dt: number): void {
		if (this.#degradeStep >= 2) return;
		this.#frameSamples.push(dt);
		if (now - this.#sampleStart < DEGRADE_WINDOW_MS) return;
		const avg = this.#frameSamples.reduce((a, b) => a + b, 0) / this.#frameSamples.length;
		this.#frameSamples = [];
		this.#sampleStart = now;
		// İlk pencere shader derlemesi ve video yüklemesini içerir; ölçüme katılmaz.
		if (!this.#warmedUp) {
			this.#warmedUp = true;
			return;
		}
		if (avg <= DEGRADE_FRAME_MS) return;
		this.#degradeStep++;
		if (this.#degradeStep === 1) this.#playCount = 4;
		else this.resize(this.#cssW, this.#cssH, this.#dpr);
		console.info(`[wall] avg frame ${avg.toFixed(1)}ms → quality step ${this.#degradeStep}`);
	}

	#ensureTiles(): void {
		const need = this.#cfg.poolCols * this.#cfg.poolRows;
		while (this.#tiles.length < need) {
			const material = new THREE.ShaderMaterial({
				vertexShader: tileVertex,
				fragmentShader: tileFragment,
				transparent: true,
				depthWrite: false,
				depthTest: false,
				uniforms: {
					uR: { value: 1 },
					uCenter: { value: new THREE.Vector2() },
					uQuad: { value: new THREE.Vector2() },
					uSize: { value: new THREE.Vector2() },
					uHover: { value: 0 },
					uVideo: { value: null },
					uLabel: { value: null },
					uVideoAspect: { value: 16 / 9 },
					uRadius: { value: 1 },
					uMode: { value: 2 },
					uSurface: { value: new THREE.Color(colors.liquid3) },
					uInk: { value: new THREE.Color(colors.ink) },
					uWhite: { value: new THREE.Color(colors.white) },
					uEnv: { value: this.#env },
					uBevel: { value: 1 },
					uBevelPower: { value: LOOK.bevelPower },
					uThickness: { value: 1 },
					uDome: { value: 1 },
					uRefract: { value: LOOK.refract },
					uIor: { value: LOOK.ior },
					uDispersion: { value: LOOK.dispersion },
					uEnvIntensity: { value: LOOK.envIntensity },
					uFaceVeil: { value: LOOK.faceVeil },
					uTint: { value: new THREE.Color(colors.liquid3) },
					uOpacity: { value: 1 }
				}
			});
			const mesh = new THREE.Mesh(this.#geometry, material);
			mesh.frustumCulled = false;
			this.#scene.add(mesh);
			this.#tiles.push({ mesh, material, key: '', hover: 0 });
		}
		this.#tiles.forEach((t, i) => (t.mesh.visible = i < need));
	}

	async #rebuildLabels(): Promise<void> {
		const version = ++this.#labelVersion;
		const { tileW, tileH } = this.#cfg;
		const canvases = await Promise.all(
			this.#opts.videos.map((v) => createLabelCanvas(v, tileW, tileH, Math.max(2, this.#dpr)))
		);
		if (version !== this.#labelVersion) return;
		canvases.forEach((c, i) => {
			this.#labels[i].dispose();
			const tex = new THREE.CanvasTexture(c);
			tex.colorSpace = THREE.SRGBColorSpace;
			tex.anisotropy = this.#renderer.capabilities.getMaxAnisotropy();
			tex.anisotropy = 4;
			this.#labels[i] = tex;
		});
		if (!this.#active) this.#render(0);
	}

	#render(dt: number): void {
		const { tileW, tileH } = this.#cfg;
		const quadW = tileW + tileH * SHADOW_PAD * 2;
		const quadH = tileH * (1 + SHADOW_PAD * 2);
		const slots = wrapTiles(this.#offsetX, this.#offsetY, this.#cfg);
		const count = this.#opts.videos.length;
		const visible: { videoIndex: number; x: number; y: number }[] = [];
		const ease = 1 - Math.pow(0.001, dt / 250);

		slots.forEach((s, i) => {
			const t = this.#tiles[i];
			const u = t.material.uniforms;
			const theta = Math.hypot(s.x, s.y) / this.#R;
			t.mesh.visible = theta < MAX_THETA;
			if (!t.mesh.visible) return;

			const key = `${s.col},${s.row}`;
			if (t.key !== key) {
				t.key = key;
				t.hover = 0;
			}
			const target = key === this.#hoverKey ? 1 : 0;
			t.hover += (target - t.hover) * (dt === 0 ? 1 : ease);

			const vi = videoIndexFor(s.col, s.row, count);
			visible.push({ videoIndex: vi, x: s.x, y: s.y });

			u.uR.value = this.#R;
			(u.uCenter.value as THREE.Vector2).set(s.x, s.y);
			(u.uSize.value as THREE.Vector2).set(tileW, tileH);
			(u.uQuad.value as THREE.Vector2).set(quadW, quadH);
			u.uHover.value = t.hover;
			u.uRadius.value = tileW * LOOK.radius;
			u.uBevel.value = tileW * LOOK.bevel;
			u.uThickness.value = tileW * LOOK.thickness;
			u.uDome.value = tileW * LOOK.dome;
			u.uMode.value = this.#pool.mode(vi);
			u.uVideo.value = this.#pool.texture(vi);
			u.uVideoAspect.value = this.#pool.aspect(vi);
			u.uLabel.value = this.#labels[vi];
			// Merkeze yakın karolar en son çizilir (üstte kalır).
			t.mesh.renderOrder = -theta + t.hover;
		});

		if (this.#active) this.#pool.setPlaying(pickPlaying(visible, this.#playCount));
		this.#renderer.render(this.#scene, this.#camera);
	}

	#tileUnder(clientX: number, clientY: number): { col: number; row: number } | null {
		const rect = this.#renderer.domElement.getBoundingClientRect();
		const ndc = new THREE.Vector2(
			((clientX - rect.left) / rect.width) * 2 - 1,
			-((clientY - rect.top) / rect.height) * 2 + 1
		);
		this.#raycaster.setFromCamera(ndc, this.#camera);
		const { origin, direction } = this.#raycaster.ray;
		const hit = raySphereHit(
			[origin.x, origin.y, origin.z],
			[direction.x, direction.y, direction.z],
			this.#R
		);
		if (!hit) return null;
		const [x, y] = unprojectFromSphere(hit[0], hit[1], hit[2], this.#R);
		return tileAt(x, y, this.#offsetX, this.#offsetY, this.#cfg);
	}
}
