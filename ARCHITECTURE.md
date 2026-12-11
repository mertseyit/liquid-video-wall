# Liquid Video Wall — Mimari

> Kodun haritası: parçalar nerede, nasıl bağlanıyor, hangi kararlar neden alındı.
> **Kısa tut (~150 satır).** Kodu satır satır anlatma; değişmeyen iskeleti ve kararları yaz.
> Yapıyı değiştiren her işten sonra güncellenir. Son güncelleme: 2026-12-12

## Genel bakış

Sunucu tarafı olmayan (veya çok ince) bir SvelteKit sitesi. Video listesi statik bir veri dosyasından
gelir; sayfalar SvelteKit route'ları ile oluşturulur. Ana sayfadaki video wall, tarayıcıda çalışan bir
render katmanıdır: sürükleme girdisini alır, sonsuz grid'in görünen karolarını hesaplar, ekrandaki
videoları oynatır, diğerlerini durdurur. **Şu an sadece SvelteKit iskeleti var; aşağıdakilerin çoğu planlanan.**

```mermaid
flowchart LR
  Kullanici[Kullanıcı] --> Route[SvelteKit route]
  Route --> Veri[(src/lib/data/videos.ts)]
  Route --> Wall[VideoWall bileşeni]
  Wall --> Render[Cam efekti: CSS/SVG veya WebGL]
  Wall --> Video[(static/videos veya CDN)]
```

## Teknoloji yığını

| Katman               | Seçim                                                                 | Neden                                                                      |
| -------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| İstemci              | SvelteKit 3 + Svelte 5 (runes), TypeScript                            | Kullanıcının tercihi; çok sayfalı site için dosya tabanlı routing          |
| Build                | Vite                                                                  | SvelteKit varsayılanı                                                      |
| Cam / kırılma efekti | **Karar bekliyor** — SVG `feDisplacementMap` + CSS ya da WebGL shader | Referanstaki kenar kırılması + renk sapması; performans testiyle seçilecek |
| Test                 | Vitest (unit)                                                         | sv ile kuruldu                                                             |
| Kalite               | ESLint + Prettier (prettier-plugin-svelte)                            | sv ile kuruldu; otomatik-bicim hook'u Prettier'ı kullanır                  |
| Barındırma           | **Karar bekliyor** (şimdilik adapter-auto)                            | Hedef platform seçilince adapter değişecek                                 |

## Klasör yapısı

```
/
├── src/
│   ├── routes/          # sayfalar (+page.svelte, +layout.svelte)
│   ├── lib/             # paylaşılan kod ($lib)
│   │   ├── components/  # (planlanan) VideoWall, GlassTile, ...
│   │   ├── data/        # (planlanan) video listesi
│   │   └── styles/      # (planlanan) tokens.css — DESIGN.md'den üretilir
│   └── app.html
├── static/              # (planlanan) yerel video/poster dosyaları
├── docs/                # tasarım ve marka brief'leri
├── .claude/             # skill'ler, hook'lar, Claude ayarları (elle düzenlenmez)
└── AGENTS.md, CLAUDE.md, ARCHITECTURE.md, (planlanan) PRD.md, DESIGN.md
```

## Ana akışlar

- (planlanan) Ana sayfa: `routes/+page.svelte` → `VideoWall` → görünür karoları hesapla → `GlassTile` × N
- (planlanan) Video detay: `routes/video/[slug]/+page.ts` → veri dosyasından kayıt → detay sayfası
- (planlanan) Kategori: `routes/kategori/[slug]` → filtrelenmiş wall/liste

## Veri modeli

- (planlanan) `Video { slug, code (ILG-01), category, title, subtitle, src, poster, year }`

## Dış servisler

| Servis | Ne için   | Yapılandırma (env değişkeni ADI) |
| ------ | --------- | -------------------------------- |
| —      | Henüz yok | —                                |

## Ortamlar ve komutlar

- **Geliştirme:** `npm run dev` → http://localhost:5173
- **Test:** `npm test`, `npm run check`, `npm run lint`
- **Build / yayın:** `npm run build`, `npm run preview`
- **Env değişkenleri:** `.env.example` dosyasında (değerler asla bu dosyaya yazılmaz)

## Önemli kararlar

| Tarih      | Karar                             | Neden                                                                               | Değerlendirilen alternatifler |
| ---------- | --------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------- |
| 2026-12-12 | SvelteKit (düz Svelte+Vite değil) | Çok sayfalı site: routing, SEO, ön-render hazır gelir                               | Svelte + svelte-spa-router    |
| 2026-12-12 | Tailwind kullanılmadı             | Tasarım tokenları design-lock ile `tokens.css`'te; cam efekti özel CSS/shader ister | Tailwind v4                   |
| 2026-12-12 | `package-lock.json` git'e dahil   | Tekrarlanabilir kurulum (sv şablonu varsayılan olarak hariç tutuyordu)              | —                             |

## Bilinen kısıtlar / teknik borç

- Çok sayıda eşzamanlı `<video>` tarayıcıyı zorlar; ekran dışı videolar durdurulmalı, düşük çözünürlüklü kaynaklar kullanılmalı.
- Video kaynakları (lisans, barındırma) henüz belirlenmedi.
