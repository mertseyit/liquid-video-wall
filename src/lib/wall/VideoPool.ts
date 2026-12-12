import * as THREE from 'three';
import type { Video } from '#lib/data/videos.ts';
import { textureSourceFor } from './playback.ts';

interface Entry {
	el: HTMLVideoElement;
	videoTex: THREE.VideoTexture;
	posterTex: THREE.Texture;
	videoReady: boolean;
	posterReady: boolean;
	failed: boolean;
	aspect: number;
}

/** Her video için tek <video> ve tek doku; aynı videoyu gösteren karolar dokuyu paylaşır. */
export class VideoPool {
	#entries: Entry[];
	#reducedMotion: boolean;
	#playing = new Set<number>();

	constructor(videos: Video[], reducedMotion: boolean) {
		this.#reducedMotion = reducedMotion;
		const loader = new THREE.TextureLoader();
		this.#entries = videos.map((v) => {
			const el = document.createElement('video');
			el.muted = true;
			el.loop = true;
			el.playsInline = true;
			el.preload = reducedMotion ? 'none' : 'metadata';
			el.src = v.src;

			const videoTex = new THREE.VideoTexture(el);
			videoTex.colorSpace = THREE.SRGBColorSpace;
			const entry: Entry = {
				el,
				videoTex,
				posterTex: new THREE.Texture(),
				videoReady: false,
				posterReady: false,
				failed: false,
				aspect: 16 / 9
			};

			el.addEventListener('loadeddata', () => {
				entry.videoReady = !entry.failed;
				if (el.videoWidth) entry.aspect = el.videoWidth / el.videoHeight;
			});
			el.addEventListener('error', () => {
				entry.failed = true;
				entry.videoReady = false;
			});

			entry.posterTex = loader.load(
				v.poster,
				(tex) => {
					entry.posterReady = true;
					const img = tex.image;
					if (!entry.videoReady && img.naturalWidth)
						entry.aspect = img.naturalWidth / img.naturalHeight;
				},
				undefined,
				() => {
					entry.posterReady = false;
				}
			);
			entry.posterTex.colorSpace = THREE.SRGBColorSpace;
			return entry;
		});
	}

	get size(): number {
		return this.#entries.length;
	}

	mode(index: number): 0 | 1 | 2 {
		const e = this.#entries[index];
		const src = textureSourceFor({
			videoReady: e.videoReady,
			posterReady: e.posterReady,
			reducedMotion: this.#reducedMotion
		});
		return src === 'video' ? 0 : src === 'poster' ? 1 : 2;
	}

	texture(index: number): THREE.Texture {
		const e = this.#entries[index];
		return this.mode(index) === 0 ? e.videoTex : e.posterTex;
	}

	aspect(index: number): number {
		return this.#entries[index].aspect;
	}

	setPlaying(indices: Set<number>): void {
		if (this.#reducedMotion) return;
		this.#entries.forEach((e, i) => {
			const want = indices.has(i) && !e.failed;
			if (want && !this.#playing.has(i)) {
				this.#playing.add(i);
				e.el.play().catch(() => this.#playing.delete(i));
			} else if (!want && this.#playing.has(i)) {
				this.#playing.delete(i);
				e.el.pause();
			}
		});
	}

	pauseAll(): void {
		this.setPlaying(new Set());
	}

	dispose(): void {
		for (const e of this.#entries) {
			e.el.pause();
			e.el.removeAttribute('src');
			e.el.load();
			e.videoTex.dispose();
			e.posterTex.dispose();
		}
		this.#playing.clear();
	}
}
