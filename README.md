# Refract — Liquid Video Wall

![Küre yüzeyine bükülmüş liquid-glass video duvarı](docs/screenshots/wall.jpg)

**Canlı:** https://mertseyit.github.io/liquid-video-wall/ (masaüstü tarayıcı, en az 900 px genişlik)

Sürüklenerek gezilen, sonsuz bir video arşivi. Her video, küre yüzeyine bükülmüş kalın bir cam karonun
içinde oynar: kenarlarda gerçek kırılma (Snell yasası), bakış açısına göre değişen ortam yansımaları,
hafif dispersiyon ve kubbeli cam yüzey. Üstte liquid-glass arka planlı, ortalı bir karşılama bölümü var.

![Karşılama bölümü](docs/screenshots/hero.jpg)

## Özellikler

- **Sonsuz video wall** — fareyle sürükle (ataletli), yatay tekerlek veya ok tuşlarıyla kaydır;
  karoya tıkla ya da duvar odaktayken Enter'a bas, video sayfası açılsın.
- **Cam shader'ı** — superellipse pah profili, `refract()` ile fiziksel kırılma, prosedürel
  equirectangular ortam haritasından Fresnel ağırlıklı yansıma, kanal başına IOR farkıyla dispersiyon.
- **Performans** — tek three.js canvas; merkeze en yakın en fazla 8 video oynar, gerisi poster gösterir.
  Duvar görünmüyorsa veya sekme gizliyse render ve videolar durur; kare süresi yükselirse kalite
  kendiliğinden düşer.
- **Erişilebilirlik** — `prefers-reduced-motion` ile atalet ve otomatik oynatma kapanır; ekran okuyucular
  ve arama motorları için gizli video link listesi sunucu HTML'inde yer alır.
- **Masaüstü odaklı** — 900 px'ten dar ekranlarda site yerine "geniş ekranda açın" uyarısı gösterilir.

## Teknoloji

SvelteKit 3 · Svelte 5 (runes) · TypeScript · Vite · three.js · Vitest ·
Plus Jakarta Sans + JetBrains Mono (fontsource)

## Başlarken

```sh
npm install
npm run dev        # http://localhost:5173
```

| Komut             | Ne yapar                    |
| ----------------- | --------------------------- |
| `npm test`        | Unit testler (Vitest)       |
| `npm run check`   | Tip kontrolü (svelte-check) |
| `npm run lint`    | Prettier + ESLint           |
| `npm run build`   | Production build            |
| `npm run preview` | Build'i yerelde önizle      |

## Yayın (GitHub Pages)

`main` dalına her push'ta [.github/workflows/deploy.yml](.github/workflows/deploy.yml) testleri ve tip
kontrolünü çalıştırır, siteyi `adapter-static` ile build eder ve GitHub Pages'e yükler. Site alt
klasörde yayınlandığı için build `BASE_PATH=/<repo-adı>` ile alınır. Yerelde aynısını denemek için:

```sh
BASE_PATH=/liquid-video-wall npm run build
BASE_PATH=/liquid-video-wall npm run preview   # http://localhost:4173/liquid-video-wall/
```

## Proje yapısı

```
src/
├── routes/              # / (hero + wall), /video/[slug], /categories, /about
└── lib/
    ├── components/      # SiteNav, Hero, LiquidBackground, VideoWall, NarrowScreenNotice
    ├── wall/            # grid, küre eğrisi, pan, oynatma kuralları, cam shader'ları, WallRenderer
    ├── liquid/          # hero arka plan shader'ı
    ├── data/videos.ts   # video listesi
    └── styles/          # tasarım tokenları (DESIGN.md'den)
static/videos/           # klipler (640px mp4) + posterler
```

Ayrıntılar: [ARCHITECTURE.md](ARCHITECTURE.md) · tasarım sistemi: [DESIGN.md](DESIGN.md) ·
ürün kapsamı: [PRD.md](PRD.md)

## Kaynaklar ve teşekkür

- Görsel referans: [Liquid Glass Gallery](https://liquidglassdesign.com/gallery/liquid-glass-gallery)
- Cam tekniği: [Building an Infinite Liquid Glass Grid (Codrops)](https://tympanus.net/codrops/2026/09/08/building-an-infinite-liquid-glass-grid-with-three-js-webgpu-and-tsl/)
  ve [Liquid Glass in the Browser (kube.io)](https://kube.io/blog/liquid-glass-css-svg/)
- Videolar: Pexels — ayrıntılı liste [static/videos/CREDITS.md](static/videos/CREDITS.md)
