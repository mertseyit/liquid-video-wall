# Liquid Video Wall — Mimari

> Kodun haritası: parçalar nerede, nasıl bağlanıyor, hangi kararlar neden alındı.
> **Kısa tut (~150 satır).** Kodu satır satır anlatma; değişmeyen iskeleti ve kararları yaz.
> Yapıyı değiştiren her işten sonra güncellenir. Son güncelleme: 2026-12-12

## Genel bakış

Sunucu tarafı olmayan bir SvelteKit sitesi. Video listesi statik bir veri dosyasından gelir. Ana sayfa:
liquid-glass hero + küremsi (sphere'e bükülmüş) sonsuz video wall. Wall tek bir three.js canvas'ında
çizilir: sürükleme girdisi → offset → görünen karolar → küre projeksiyonu → cam shader'ı. Merkeze en
yakın en fazla 8 video oynar, diğerleri poster gösterir. 900 px altındaki ekranlarda site yerine
"geniş ekranda açın" uyarısı gösterilir.

```mermaid
flowchart LR
  Kullanici[Kullanıcı] --> Layout[+layout.svelte · 900px kapısı]
  Layout --> Home[+page.svelte]
  Home --> Hero[Hero + LiquidBackground]
  Home --> Wall[VideoWall.svelte]
  Wall --> Pan[wall/pan.ts]
  Wall --> Renderer[wall/WallRenderer.ts · three.js]
  Renderer --> Grid[wall/grid.ts]
  Renderer --> Curve[wall/curve.ts]
  Renderer --> Pool[wall/VideoPool.ts]
  Pool --> Static[(static/videos)]
  Wall --> Veri[(data/videos.ts)]
  Wall -->|tıklama| Detay[video/[slug]]
```

## Teknoloji yığını

| Katman        | Seçim                                                                                         | Neden                                                               |
| ------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| İstemci       | SvelteKit 3 + Svelte 5 (runes), TypeScript                                                    | Kullanıcının tercihi; çok sayfalı site için dosya tabanlı routing   |
| Build         | Vite                                                                                          | SvelteKit varsayılanı                                               |
| Cam / kırılma | three.js 0.187 (doğrudan, Threlte yok) — özel GLSL ShaderMaterial                             | Kenar kırılması + renk sapması + küre bükmesi tek canvas'ta, 60 fps |
| Fontlar       | @fontsource-variable/plus-jakarta-sans, @fontsource/jetbrains-mono                            | Self-host, DESIGN.md fontları                                       |
| Test          | Vitest (unit)                                                                                 | sv ile kuruldu                                                      |
| Kalite        | ESLint + Prettier (prettier-plugin-svelte)                                                    | sv ile kuruldu; otomatik-bicim hook'u Prettier'ı kullanır           |
| Barındırma    | GitHub Pages — `@sveltejs/adapter-static`, tüm sayfalar ön-render, `BASE_PATH` ile alt klasör | Sunucusuz statik site; Actions ile her `main` push'unda yayın       |

## Klasör yapısı

```
/
├── src/
│   ├── routes/
│   │   ├── +layout.svelte        # fontlar, global.css, 900px kapısı (NarrowScreenNotice)
│   │   ├── +page.svelte          # SiteNav + Hero + VideoWall
│   │   ├── categories/, about/   # yer tutucu sayfalar (PlaceholderPage)
│   │   └── video/[slug]/         # ön-render edilen detay sayfası (+page.ts load, 404)
│   ├── lib/                      # paylaşılan kod — #lib/<yol>.ts ile içe aktarılır
│   │   ├── components/           # SiteNav, Hero, LiquidBackground, VideoWall, NarrowScreenNotice, PlaceholderPage
│   │   ├── data/videos.ts        # Video listesi (12 kayıt) + getVideo
│   │   ├── liquid/               # hero arka planı shader'ı (domain-warped fbm)
│   │   ├── wall/                 # grid, curve, pan, keys, playback (saf, test edilir) + shaders, envMap (cam yansıma ortamı), tileTexture, VideoPool, WallRenderer
│   │   ├── styles/               # tokens.css (DESIGN.md'den), tokens.ts (JS aynası), global.css
│   │   └── viewport.ts           # MIN_WIDTH=900, isWideScreen
│   └── app.html
├── static/videos/                # <slug>.mp4 (640px, ≤1 MB) + <slug>.jpg poster, CREDITS.md (Pexels)
├── docs/                         # spec, plan, referans görseller
├── .claude/                      # skill'ler, hook'lar, Claude ayarları (elle düzenlenmez)
└── AGENTS.md, CLAUDE.md, ARCHITECTURE.md, PRD.md, DESIGN.md
```

## Ana akışlar

- **Ana sayfa:** `VideoWall` WebGL2 yoksa poster grid'e düşer; varsa `WallRenderer`'ı dinamik import eder.
  Her rAF: `PanController.step(dt)` → `setOffset` → `wrapTiles` (görünen karolar) → `projectToSphere`
  (vertex shader'da) → `pickPlaying` (merkeze en yakın 8) → `VideoPool.setPlaying`.
- **Tıklama:** kamera ışını → `raySphereHit` → `unprojectFromSphere` → `tileAt` → `videoIndexFor` →
  `goto(resolve('/video/[slug]'))`. 5 px'ten fazla hareket sürükleme sayılır, tıklama değil.
- **Durdurma:** wall görünmüyorsa (IntersectionObserver, `isInView`) veya sekme gizliyse render ve
  videolar durur. Hero arka planı da aynı kurala uyar.
- **Performans düşürme:** 2 sn'lik ortalama kare >20 ms ise 8→4 video, sonra DPR 1.5 (ilk pencere ısınma).
- **Reduced motion:** atalet 0, videolar `preload=none` ve oynatılmaz (poster), hero tek kare çizer.

## Veri modeli

- `Video { slug, code (RF-01), category, title, subtitle, src, poster, year }` — `src/lib/data/videos.ts`

## Dış servisler

| Servis | Ne için                                             | Yapılandırma (env değişkeni ADI) |
| ------ | --------------------------------------------------- | -------------------------------- |
| —      | Yok (videolar Pexels'ten indirilip static/ altında) | —                                |

## Ortamlar ve komutlar

- **Geliştirme:** `npm run dev` → http://localhost:5173
- **Test:** `npm test`, `npm run check`, `npm run lint`
- **Build / yayın:** `npm run build`, `npm run preview` · Pages: `.github/workflows/deploy.yml` (`main`'e push → test + check + build → yayın)
- **Env değişkenleri:** `.env.example` dosyasında (değerler asla bu dosyaya yazılmaz)

## Önemli kararlar

| Tarih      | Karar                                                | Neden                                                                                                                              | Değerlendirilen alternatifler        |
| ---------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 2026-12-12 | SvelteKit (düz Svelte+Vite değil)                    | Çok sayfalı site: routing, SEO, ön-render hazır gelir                                                                              | Svelte + svelte-spa-router           |
| 2026-12-12 | Tailwind kullanılmadı                                | Tasarım tokenları design-lock ile `tokens.css`'te; cam efekti özel CSS/shader ister                                                | Tailwind v4                          |
| 2026-12-12 | `package-lock.json` git'e dahil                      | Tekrarlanabilir kurulum                                                                                                            | —                                    |
| 2026-12-12 | Wall: tek three.js canvas, doğrudan three            | Küre bükmesi + kırılma DOM/SVG ile 60 fps tutmaz; Threlte ek soyutlama getirir                                                     | SVG feDisplacementMap + CSS, Threlte |
| 2026-12-12 | 900 px altı desteklenmiyor                           | Kullanıcı kararı: telefonda sadece uyarı                                                                                           | Mobil uyarlama                       |
| 2026-12-12 | `#lib/...ts` importları                              | SvelteKit 3'te `$lib` kaldırıldı; TS uzantısız alt yolu çözemiyor                                                                  | —                                    |
| 2026-12-12 | Küre yarıçapı = 1.25 × genişlik                      | 0.85 top gibi görünüp köşeleri açıkta bırakıyordu                                                                                  | 0.85w                                |
| 2026-12-12 | GitHub Pages + adapter-static                        | Ücretsiz statik barındırma; site zaten tamamen statik                                                                              | Vercel, Netlify                      |
| 2026-12-12 | Medya yolları `asset()` ile, `paths.relative: false` | Alt klasörde (`/liquid-video-wall`) doğru yol; ön-render'da modül tek kez değerlendirildiği için göreli yol sayfaya göre bozulurdu | Göreli yollar                        |

## Bilinen kısıtlar / teknik borç

- Kategori ve hakkında sayfaları yer tutucu; video detay sayfası basit.
- Reduced motion yalnızca unit testlerle doğrulandı (tarayıcıda emüle edilemedi).
