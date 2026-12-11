# Hero + Curved Video Wall Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Refract home page: a centered light liquid-glass hero above an infinite, drag-to-explore video wall whose glass tiles bend over a sphere, plus a narrow-screen notice for phones.

**Architecture:** SvelteKit page with HTML hero over a small three.js liquid-background canvas, and a second three.js canvas for the wall. Wall math (grid wrap, sphere projection, pan/inertia, playback priority) lives in pure TS modules with Vitest tests; the renderer bends subdivided tile planes in the vertex shader and draws glass (refraction, chromatic aberration, rim light) in the fragment shader, with tile text baked into canvas2D textures.

**Tech Stack:** SvelteKit 3, Svelte 5 runes, TypeScript, three 0.187, Vitest, @fontsource-variable/plus-jakarta-sans 5.3, @fontsource/jetbrains-mono 5.3.

**Spec:** `docs/superpowers/specs/2026-12-12-hero-video-wall-design.md` (Turkish). Visual references: `docs/references/portfolio-hero.png` (hero, background), liquidglassdesign.com "Liquid Glass Gallery" video (wall).

## Global Constraints

- Light theme only. Fonts: Plus Jakarta Sans (400/500/600) for everything; JetBrains Mono 400 for small uppercase labels (letter-spacing 0.14em, 11px).
- Colors only from DESIGN.md / tokens. Values: bg `#EEF2F8`, ink `#0F2340`, text `#3B4B63`, text-muted `#5A6A82`, accent gradient `#2F5EA8 → #7AA3DC`, success `#22A06B`, liquid `#6F97CF` `#9AB6DE` `#C9D8EE`, white `#FFFFFF`, glass surface `rgba(255,255,255,0.55)`, glass edge `rgba(255,255,255,0.8)`, shadow `rgba(15,35,64,0.12)`–`rgba(15,35,64,0.25)`.
- Spacing scale 4, 8, 12, 16, 24, 32, 48, 64, 96. Radius: pill 999px, card 20px, tile ≈12% of tile width.
- Display type `clamp(48px, 8vw, 120px)`, line-height 0.95, letter-spacing -0.04em. Body 18px / 1.5.
- All copy in English, exactly as given in this plan.
- Svelte 5 runes only; `<script lang="ts">`; imports via `$lib/...`.
- Viewport width `< 900px` → only the narrow-screen notice renders; three.js, videos and WebGL are never loaded.
- Wall: tile aspect 4:3, gap ≈6% of tile width, alternate rows offset by half a tile, tiles subdivided 16×12, at most 8 videos playing (nearest the center), device pixel ratio capped at 2.
- Mouse wheel scrolls the page, not the wall; drag pans the wall; horizontal wheel/trackpad pans the wall horizontally.
- Click = pointer released after moving `< 5px`.
- `prefers-reduced-motion`: no inertia, static liquid background, wall tiles show posters (no video playback).
- Do not edit anything under `.claude/` (proje-koruma blocks it). Do not read `.env`.
- Every task ends with `npm run check`, `npm run lint`, `npm test` passing and `python .claude/skills/design-lock/scripts/check_design.py` reporting no violations.

## Review Focus

- A video file missing or failing to decode → that tile shows its poster, or the surface color if the poster also fails; no black tiles, no console exceptions loop. (Task 6: `textureSourceFor` test.)
- Resizing the window across 900px → the page switches between notice and site without reload, and the wall canvas resizes without stretching. (Task 2: `isWideScreen` boundary test; Task 6 manual check.)
- A drag that ends on a tile → no navigation; only a < 5px press-release navigates. (Task 4: `PanController` click test.)
- Wall scrolled out of view or tab hidden → render loop and all videos stop. (Task 6: `shouldRender` test.)
- Very long drags (offset ≈ 1e6 px) → tiles keep exact layout, no jitter from float precision. (Task 4: `wrapTiles` large-offset test.)

---

### Task 1: Design system, PRD and fonts

**Files:**

- Create: `DESIGN.md`, `PRD.md`, `src/lib/styles/tokens.css`, `src/lib/styles/tokens.ts`, `src/lib/styles/global.css`, `src/lib/styles/tokens.spec.ts`
- Modify: `src/routes/+layout.svelte`, `package.json` (deps), `.design-lock.json` (only if a token path is not matched; `**/tokens.css` and `**/tokens.ts` already are)
- Delete: `src/lib/vitest-examples/greet.ts`, `greet.spec.ts` (scaffold sample; delete the two files individually, then the empty folder with `rmdir` — proje-koruma blocks recursive deletes)

**Interfaces:**

- Produces: CSS custom properties `--color-bg`, `--color-ink`, `--color-text`, `--color-text-muted`, `--color-accent-from`, `--color-accent-to`, `--color-success`, `--color-liquid-1`, `--color-liquid-2`, `--color-liquid-3`, `--color-white`, `--glass-surface`, `--glass-edge`, `--shadow-sm`, `--shadow-md`, `--font-sans`, `--font-mono`, `--space-1`…`--space-9` (4…96), `--radius-pill`, `--radius-card`, `--text-display`, `--text-body`, `--text-label`.
- Produces: `src/lib/styles/tokens.ts` → `export const colors: { bg: string; ink: string; text: string; textMuted: string; accentFrom: string; accentTo: string; success: string; liquid1: string; liquid2: string; liquid3: string; white: string }` (hex strings; used for shader uniforms and canvas2D text), `export const fonts: { sans: string; mono: string }`.

- [ ] **Step 1:** Write `DESIGN.md` from `.claude/skills/design-lock/templates/DESIGN.md.template` using the spec's "Tasarım sistemi" section. Source line: "Kullanıcının portfolyo ekran görüntüsü (docs/references/portfolio-hero.png)". Font section must name `Plus Jakarta Sans Variable` and `JetBrains Mono` exactly (the checker matches family names). Components: glass pill, dark pill button, glass tile, narrow-screen card. Motion: inertia friction, 150/250ms UI transitions, none under reduced motion. Changelog row `2026-12-12 | İlk sürüm | —`.
- [ ] **Step 2:** Write `PRD.md` from `.claude/skills/project-docs/templates/PRD.md.template`, filled from the spec (purpose, audience: people who enjoy browsing short ambient films on desktop; phase-1 scope; non-goals; phones unsupported).
- [ ] **Step 3:** `npm i @fontsource-variable/plus-jakarta-sans@5.3.1 @fontsource/jetbrains-mono@5.3.1`
- [ ] **Step 4: Write the failing test** `src/lib/styles/tokens.spec.ts`:

```ts
import { readFileSync } from 'node:fs';
import { colors } from './tokens';
const css = readFileSync('src/lib/styles/tokens.css', 'utf8');
const cssVar = (name: string) =>
	css
		.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]
		.trim()
		.toLowerCase();

test('tokens.ts colors mirror tokens.css', () => {
	expect(cssVar('color-bg')).toBe(colors.bg.toLowerCase());
	expect(cssVar('color-ink')).toBe(colors.ink.toLowerCase());
	expect(cssVar('color-accent-from')).toBe(colors.accentFrom.toLowerCase());
	expect(cssVar('color-accent-to')).toBe(colors.accentTo.toLowerCase());
	expect(colors.bg).toBe('#EEF2F8');
	expect(colors.ink).toBe('#0F2340');
});
```

- [ ] **Step 5:** Run `npm test` → FAIL (module missing).
- [ ] **Step 6:** Write `tokens.css` (`:root` block with every property above), `tokens.ts`, and `global.css` (imports tokens.css; base `html,body` bg/text/font from tokens; `.visually-hidden`; `.mono-label` using `--font-mono`, 11px, uppercase, 0.14em). In `+layout.svelte` import both fontsource packages (`@fontsource-variable/plus-jakarta-sans`, `@fontsource/jetbrains-mono/400.css`) and `$lib/styles/global.css`. Delete `src/lib/vitest-examples/`.
- [ ] **Step 7:** Run `npm test` → PASS; `python .claude/skills/design-lock/scripts/check_design.py` → no violations; `npm run check && npm run lint` → clean.
- [ ] **Step 8: Commit** `feat: design system tokens, DESIGN.md, PRD.md, fonts`

---

### Task 2: Video data, narrow-screen gate, placeholder routes

**Files:**

- Create: `src/lib/data/videos.ts`, `src/lib/data/videos.spec.ts`, `src/lib/viewport.ts`, `src/lib/viewport.spec.ts`, `src/lib/components/NarrowScreenNotice.svelte`, `src/routes/video/[slug]/+page.ts`, `src/routes/video/[slug]/+page.svelte`, `src/routes/video/[slug]/page.spec.ts`, `src/routes/categories/+page.svelte`, `src/routes/about/+page.svelte`
- Modify: `src/routes/+layout.svelte`

**Interfaces:**

- Produces: `export type Category = 'sea' | 'sky' | 'city' | 'mountain' | 'night'`; `export interface Video { slug: string; code: string; category: Category; title: string; subtitle: string; src: string; poster: string; year: number }`; `export const videos: Video[]`; `export function getVideo(slug: string): Video | undefined`.
- Produces: `export const MIN_WIDTH = 900`; `export function isWideScreen(width: number): boolean`.
- Produces: layout renders `NarrowScreenNotice` when not wide, otherwise `children` — so no route below it loads three.js on phones (wall/background modules are imported dynamically in Tasks 3 and 6).

Video entries (`src` = `/videos/<slug>.mp4`, `poster` = `/videos/<slug>.jpg`, year 2026):

| code  | slug        | category | title       | subtitle                             |
| ----- | ----------- | -------- | ----------- | ------------------------------------ |
| RF-01 | low-tide    | sea      | Low Tide    | Salt kept in the sand.               |
| RF-02 | cloud-shelf | sky      | Cloud Shelf | Weather, stacked and filed.          |
| RF-03 | night-grid  | city     | Night Grid  | Every window keeps its own hours.    |
| RF-04 | first-snow  | mountain | First Snow  | The ridge forgets its outline.       |
| RF-05 | slow-orbit  | night    | Slow Orbit  | Stars, a little out of focus.        |
| RF-06 | white-water | sea      | White Water | The shore never finishes a sentence. |
| RF-07 | blue-hour   | sky      | Blue Hour   | The light between two decisions.     |
| RF-08 | crosswalk   | city     | Crosswalk   | Strangers, in step for a moment.     |
| RF-09 | high-pass   | mountain | High Pass   | Thin air, clear thinking.            |
| RF-10 | neon-rain   | night    | Neon Rain   | Puddles borrowing the signs.         |
| RF-11 | open-water  | sea      | Open Water  | No edges, only weather.              |
| RF-12 | contrails   | sky      | Contrails   | Small signatures on a big page.      |

- [ ] **Step 1: Write the failing tests**
  - `videos.spec.ts`: `videos.length === 12`; slugs unique; codes are `RF-01`…`RF-12` in order; every `src` matches `/^\/videos\/[a-z-]+\.mp4$/`; `getVideo('low-tide')?.title === 'Low Tide'`; `getVideo('nope') === undefined`.
  - `viewport.spec.ts`: `isWideScreen(899) === false`, `isWideScreen(900) === true`, `isWideScreen(0) === false`.
  - `page.spec.ts`: `load({ params: { slug: 'blue-hour' } })` returns `{ video }` with `video.code === 'RF-07'`; `load({ params: { slug: 'missing' } })` rejects with status 404 (`isHttpError` from `@sveltejs/kit`).
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `videos.ts`, `viewport.ts`, `video/[slug]/+page.ts` (`load` uses `getVideo`, `error(404)` otherwise; `entries()` returns all slugs; `prerender = true`).
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** `NarrowScreenNotice.svelte`: full-viewport, static gradient of `--color-liquid-3` → `--color-bg`, centered glass card (`--glass-surface`, `--glass-edge` border, `--radius-card`, `--shadow-md`), "RF" logo pill, `<h1>Best on a bigger screen.</h1>`, `<p>Refract is a drag-to-explore video wall built for desktop and tablet. Open this link on a wider screen to step inside.</p>`.
- [ ] **Step 6:** Layout gate: `let width = $state<number | null>(null)` bound via `<svelte:window bind:innerWidth={width} />`; render nothing until width is known (avoids flashing the wrong view), then notice or `children`. Placeholder pages (`categories`, `about`, `video/[slug]`): title + one line "Coming soon." in tokens; the video page also shows a plain `<video controls muted loop>` and the title/subtitle.
- [ ] **Step 7:** `npm run dev`, open http://localhost:5173 in Chrome at 1440px and at 600px width (DevTools device toolbar): wide shows the scaffold page, narrow shows the notice; drag the window across 900px and confirm it switches without reload. Checker + check + lint clean.
- [ ] **Step 8: Commit** `feat: video data, narrow-screen notice, placeholder routes`

---

### Task 3: Nav, hero and liquid background

**Files:**

- Create: `src/lib/components/SiteNav.svelte`, `src/lib/components/Hero.svelte`, `src/lib/components/LiquidBackground.svelte`, `src/lib/liquid/liquidShader.ts`
- Modify: `src/routes/+page.svelte`, `package.json` (`npm i three@0.187.0` and `npm i -D @types/three@0.187.0`)

**Interfaces:**

- Consumes: tokens (Task 1), `colors` from `$lib/styles/tokens`.
- Produces: `+page.svelte` renders `<SiteNav />`, `<Hero />`, then `<section id="wall">` (empty until Task 6). `Hero` buttons link to `#wall` and `/categories`.
- Produces: `liquidShader.ts` → `export const liquidVertex: string; export const liquidFragment: string` (uniforms `uTime: float`, `uResolution: vec2`, `uColors: vec3[4]` = liquid1, liquid2, liquid3, bg).

- [ ] **Step 1:** `SiteNav`: fixed top, three groups matching `docs/references/portfolio-hero.png`: left glass logo pill "RF" (link `/`); center glass pill with `Wall` (active state = brighter glass), `Categories`, `About`; right dark pill button `Explore the wall →` (`href="#wall"`, smooth scroll unless reduced motion).
- [ ] **Step 2:** `Hero`: `100svh`, content centered horizontally and vertically. Row: glass status pill with `--color-success` dot `New loops every Friday` + mono label `VIDEO ARCHIVE · VOL. 01`. `<h1>` two lines: `Moving pictures,` / `held in glass.` (second line uses accent gradient via `background-clip: text`). Paragraph `An open archive of short loops and quiet studies: sea, sky, cities at night. Drag anywhere to wander the wall.` Buttons: dark pill `Explore the wall →` and glass pill `Browse categories`.
- [ ] **Step 3:** `LiquidBackground`: absolutely positioned behind hero; `onMount` dynamically imports `three`, creates `WebGLRenderer({ alpha: false, antialias: false })` on its own canvas rendered at 0.5× CSS size (CSS scales it up), full-screen quad with `liquidFragment` (domain-warped fbm noise, slow drift, mapped through the four token colors to look like the reference's soft blue marble). Pauses when hero is out of view (IntersectionObserver) or tab hidden; under reduced motion renders one frame and stops. Disposes renderer on destroy.
- [ ] **Step 4:** Open http://localhost:5173 in Chrome at 1440×900 and compare side by side with `docs/references/portfolio-hero.png`: nav groups, pill glass, type scale and background mood match; content is centered. Check DevTools Performance: background costs < 2ms/frame.
- [ ] **Step 5:** Checker + `npm run check && npm run lint && npm test` clean.
- [ ] **Step 6: Commit** `feat: site nav, centered hero, liquid background`

---

### Task 4: Wall math (pure modules)

**Files:**

- Create: `src/lib/wall/grid.ts`, `src/lib/wall/grid.spec.ts`, `src/lib/wall/curve.ts`, `src/lib/wall/curve.spec.ts`, `src/lib/wall/pan.ts`, `src/lib/wall/pan.spec.ts`, `src/lib/wall/playback.ts`, `src/lib/wall/playback.spec.ts`

**Interfaces:**

- Produces (`grid.ts`):
  - `export interface GridConfig { tileW: number; tileH: number; gap: number; poolCols: number; poolRows: number }`
  - `export function makeGridConfig(viewportW: number, viewportH: number): GridConfig` — `tileW = viewportW * 0.27`, `tileH = tileW * 0.75`, `gap = tileW * 0.06`, pool covers viewport plus one ring of tiles on every side.
  - `export interface TileSlot { col: number; row: number; x: number; y: number }` — `x, y` are flat-plane coordinates relative to the view center (pixels, y up).
  - `export function wrapTiles(offsetX: number, offsetY: number, cfg: GridConfig): TileSlot[]` — returns exactly `poolCols * poolRows` slots: the logical tiles nearest the view center; odd rows shifted by `(tileW + gap) / 2`.
  - `export function tileAt(x: number, y: number, offsetX: number, offsetY: number, cfg: GridConfig): { col: number; row: number } | null` — null when the point is in a gap.
  - `export function videoIndexFor(col: number, row: number, count: number): number` — `((col * 5 + row * 3) % count + count) % count`.
- Produces (`curve.ts`): `export function projectToSphere(x: number, y: number, R: number): [number, number, number]` — flat point at distance `d` from origin maps onto the sphere centered `(0, 0, -R)` along the arc: `θ = d / R`, result `(x/d · R sinθ, y/d · R sinθ, R(cosθ − 1))`, origin → `(0,0,0)`; `export function unprojectFromSphere(px: number, py: number, pz: number, R: number): [number, number]` (inverse); `export function sphereRadiusFor(viewportW: number): number` (start `viewportW * 0.85`, tuned by eye in Task 6); `export function raySphereHit(origin: [number,number,number], dir: [number,number,number], R: number): [number,number,number] | null` (nearest hit on the camera-facing side).
- Produces (`pan.ts`): `export class PanController { constructor(opts: { friction: number }); offsetX: number; offsetY: number; readonly dragging: boolean; down(x: number, y: number, t: number): void; move(x: number, y: number, t: number): void; up(t: number): { wasClick: boolean }; nudge(dx: number, dy: number): void; step(dtMs: number): void }` — velocity from the last ~80ms of moves; `friction` is the per-16ms velocity multiplier (default 0.92; reduced motion passes 0 → stops on release). `wasClick` is true when total movement since `down` is `< 5px`.
- Produces (`playback.ts`): `export function pickPlaying(slots: { videoIndex: number; x: number; y: number }[], n: number): Set<number>` — unique video indices of the slots nearest the center, at most `n`; `export function shouldRender(s: { pageVisible: boolean; inView: boolean }): boolean`; `export function textureSourceFor(s: { videoReady: boolean; posterReady: boolean; reducedMotion: boolean }): 'video' | 'poster' | 'color'`.

- [ ] **Step 1: Write the failing tests**
  - grid: `wrapTiles(0,0,cfg).length === cfg.poolCols * cfg.poolRows`; slot at col 0 row 0 has `x === 0, y === 0`; row 1 slots are shifted by `(tileW+gap)/2` relative to row 0; **large offset:** slots for `offsetX = 1e6` equal (within 1e-6) slots for `offsetX = 1e6 % periodX` after mapping col/row; `tileAt` returns `{col:0,row:0}` at `(0,0)` and `null` in the middle of a horizontal gap; `videoIndexFor` never equals any neighbor's (left, right, and the two staggered tiles above/below) for all `col,row ∈ [-20,20]` with `count = 12`.
  - curve: origin maps to `[0,0,0]`; for `d = 300, R = 1000` the 3D point is at distance `R` from `(0,0,-R)`, its xy length `< 300` and `z < 0`; `unprojectFromSphere(...projectToSphere(120, -80, 900), 900)` ≈ `[120, -80]`; `raySphereHit` from `(0,0,1000)` straight down `-z` hits `[0,0,0]`.
  - pan: down(0,0,0) → move(30,−10,16) → offset `(30,−10)`; up returns `wasClick: false`; down/move 3px/up returns `wasClick: true`; after a fast release, `step(16)` ×200 brings speed below 0.01 px/frame; with `friction: 0` offset does not change after `up`.
  - playback: `pickPlaying` with 10 slots and `n = 8` returns 8 indices, closest first, duplicates collapsed; `shouldRender({pageVisible:false,inView:true}) === false`, `({true,false}) === false`, `({true,true}) === true`; `textureSourceFor` → `'video'` only when ready and not reduced motion, `'poster'` when video not ready but poster ready or reduced motion with poster, `'color'` when neither.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement the four modules to the signatures above.
- [ ] **Step 4:** `npm test` → PASS; check + lint clean.
- [ ] **Step 5: Commit** `feat: wall grid, sphere projection, pan and playback logic`

---

### Task 5: Video assets (needs the user's permission)

**Files:**

- Create: `static/videos/<slug>.mp4` and `static/videos/<slug>.jpg` for the 12 slugs in Task 2, `static/videos/CREDITS.md`

- [ ] **Step 1:** Find one Pexels clip per slug matching its title/category (free Pexels license). Prefer clips that loop calmly.
- [ ] **Step 2: STOP and ask the user** in chat, with a table: slug, Pexels page URL, file to download, size. Download nothing until they say yes. (Downloads need explicit permission.)
- [ ] **Step 3:** Download into a fresh scratch directory. If `ffmpeg` is available, transcode each to H.264, 640 px wide keeping the source aspect (the shader cover-crops to 4:3), no audio, 6–12 s, ≤ 2 MB (`-an -vf scale=640:-2 -t 10 -crf 28 -movflags +faststart`), and extract a poster frame `.jpg`. If `ffmpeg` is missing, ask the user to install it (`winget install Gyan.FFmpeg`, proje-koruma blocks global installs by the agent) or pick Pexels' smallest SD rendition and its preview image.
- [ ] **Step 4:** Copy results to `static/videos/`; write `CREDITS.md` (slug → Pexels author + URL). Verify: 24 files, each mp4 ≤ 2 MB (`ls -la static/videos`).
- [ ] **Step 5: Commit** `chore: add 12 Pexels loop videos and posters`

---

### Task 6: Wall renderer and VideoWall component

**Files:**

- Create: `src/lib/wall/shaders.ts`, `src/lib/wall/tileTexture.ts`, `src/lib/wall/VideoPool.ts`, `src/lib/wall/WallRenderer.ts`, `src/lib/components/VideoWall.svelte`
- Modify: `src/routes/+page.svelte` (mount `VideoWall` in `#wall`)

**Interfaces:**

- Consumes: everything from Task 4; `videos`, `Video` (Task 2); `colors`, `fonts` (Task 1).
- Produces (`shaders.ts`): `export const tileVertex: string; export const tileFragment: string`. Vertex uniforms: `uR: float` (sphere radius), `uCenter: vec2` (tile center in flat px), `uSize: vec2` (tile px), `uHover: float` (0–1, scales tile by up to 1.03). Vertex applies the same arc mapping as `projectToSphere` to `uCenter + position.xy * uSize`. Fragment uniforms: `uVideo: sampler2D`, `uVideoAspect: float` (cover-crop into 4:3), `uLabel: sampler2D`, `uRadius: float` (corner radius in px ≈ 0.12 · tileW), `uBg: vec3`, `uInk: vec3`, `uMode: int` (0 video, 1 poster, 2 color — same sampler for 0/1), `uSurface: vec3`.
- Fragment behavior: rounded-rect SDF; inside a bevel band of ≈8% tile width, offset the video UV along the SDF gradient (refraction), sampling R/G/B at slightly different offsets (chromatic aberration); thin bright top rim + fresnel edge light; inner shadow at the bottom; a soft darkening behind the title area; label texture composited unrefracted; alpha 0 outside the SDF. Tile drop shadow: a second, slightly larger and blurred quad behind each tile using the shadow token color.
- Produces (`tileTexture.ts`): `export async function createLabelCanvas(video: Video, w: number, h: number, dpr: number): Promise<HTMLCanvasElement>` — awaits `document.fonts.load` for both fonts; draws top-left mono `RF-01 · SEA`, top-right mono `SELECTED · 2026`, bottom-left title (Plus Jakarta 500, ≈11% of tile height, white) and subtitle (≈4%, white 75%).
- Produces (`VideoPool.ts`): `export class VideoPool { constructor(videos: Video[], reducedMotion: boolean); texture(index: number): THREE.Texture; mode(index: number): 0 | 1 | 2; setPlaying(indices: Set<number>): void; pauseAll(): void; dispose(): void }` — one muted, `playsinline`, looping `<video>` per entry (`preload="metadata"`), `VideoTexture` updated via `requestVideoFrameCallback` when available; poster `Texture` fallback; mode from `textureSourceFor`; `error` events switch to poster/color, never throw.
- Produces (`WallRenderer.ts`): `export class WallRenderer { constructor(opts: { canvas: HTMLCanvasElement; videos: Video[]; reducedMotion: boolean }); resize(cssW: number, cssH: number, dpr: number): void; setOffset(x: number, y: number): void; setPointer(clientX: number, clientY: number): void; clearPointer(): void; pick(clientX: number, clientY: number): string | null; setActive(active: boolean): void; dispose(): void }` — owns renderer, perspective camera at `(0,0,z)` chosen so the flat plane at z=0 maps 1:1 to CSS px at the center, tile mesh pool (`PlaneGeometry(1,1,16,12)` shared), `VideoPool`, rAF loop gated by `shouldRender` and `setActive`; each frame: `wrapTiles` → per-slot uniforms (`uCenter`, video/label textures via `videoIndexFor`), `pickPlaying(…, 8)` → `pool.setPlaying`; slots with `θ > 1.35` rad are hidden. `pick` = camera ray → `raySphereHit` → `unprojectFromSphere` → `tileAt` → slug. DPR = `min(devicePixelRatio, 2)`; if average frame time over 2 s exceeds 20ms, first lower playing count to 4, then DPR to 1.5.
- Produces (`VideoWall.svelte`): section `100svh`, top edge blends from `--color-bg`; dynamic-imports `WallRenderer` in `onMount`; WebGL unavailable → CSS grid of poster `<img>` links; owns a `PanController` (friction 0.92, or 0 under reduced motion) and pointer events (`setPointerCapture`; `touch-action: none` on the canvas), `wheel` with `deltaX` only pans, vertical wheel left to the page; `tabindex="0"`, `aria-label="Video wall. Use arrow keys to pan."`, arrow keys `nudge` by one tile; click (`wasClick`) → `goto('/video/' + slug)`; IntersectionObserver + `visibilitychange` → `renderer.setActive`; `ResizeObserver` → `renderer.resize`; canvas `aria-hidden="true"`; visually hidden `<ul>` of links to every video; corner mono labels `REFRACT · LIQUID GLASS ARCHIVE` (bottom-left) and `DRAG TO EXPLORE` (bottom-right).

- [ ] **Step 1:** Implement `shaders.ts`, `tileTexture.ts`, `VideoPool.ts`, `WallRenderer.ts`, `VideoWall.svelte`; mount in `+page.svelte`.
- [ ] **Step 2:** `npm run check && npm run lint && npm test` → clean; checker → no violations (shader colors come from `colors` uniforms, never literals).
- [ ] **Step 3: Visual check** in Chrome at 1440×900 against the reference video frames: center tiles flat and large, edges bend away and shrink; drag + inertia smooth; refraction and color fringe visible on edges; text bends with tiles; hover lift works; click opens `/video/<slug>`; drag ending on a tile does not navigate. Tune `sphereRadiusFor`, bevel width, aberration and rim strength by eye; commit tuned constants.
- [ ] **Step 4: Edge checks:** rename one mp4 temporarily → tile shows its poster, no console error loop (restore after); scroll back up to the hero → DevTools Performance shows the wall loop stopped; switch tabs → videos paused; DevTools rendering "prefers-reduced-motion: reduce" → no inertia, posters only; resize 1440 → 1000 → 800 → 1200 px: wall resizes, notice appears below 900 and the site returns above it; drag far (hold arrow key ~20 s) → no jitter.
- [ ] **Step 5: Performance:** DevTools Performance, 10 s of dragging on the user's laptop in Chrome: frame time ≤ 16.7ms on average with no long tasks > 50ms. If not met, confirm the auto-degrade path kicks in and report numbers.
- [ ] **Step 6:** Update `ARCHITECTURE.md` (stack: three 0.187, fontsource; folders `src/lib/wall`, `src/lib/liquid`, `src/lib/styles`, `src/lib/data`; routes `categories/`, `about/`, `video/[slug]`; decisions: three.js direct, no Threlte; phones unsupported below 900px). Run `python .claude/skills/project-docs/scripts/docs_check.py`.
- [ ] **Step 7: Commit** `feat: curved liquid-glass video wall`
