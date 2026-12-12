# Liquid Video Wall — AI Ajan Kılavuzu

> Bu projede çalışan her AI kodlama ajanı (Claude Code, Cursor, Codex...) için kurallar.
> Claude Code bu dosyayı CLAUDE.md'deki `@AGENTS.md` satırı üzerinden okur.

## Proje

Çok sayfalı bir video arşivi / galeri sitesi. Ana sayfa, sürüklenerek gezilen sonsuz bir "video wall":
yuvarlak köşeli liquid-glass karolar (kenarlarda kırılma ve renk sapması), her karoda oynayan bir video,
büyük başlık + alt yazı + mono etiketler. Diğer sayfalar: kategori filtreleri ve video detay sayfaları.
Görsel referans: liquidglassdesign.com → "Liquid Glass Gallery" (Dribbble videosu).

- **Tür:** web · **Teknoloji:** SvelteKit (Svelte 5, TypeScript), Vite

## Doküman haritası — hangi iş için ne oku

| Dosya             | Ne zaman oku                                                        | Ne zaman güncelle                                                                                       |
| ----------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `PRD.md`          | Yeni özellik, kapsam veya ürün kararı; metin/SEO içeriği            | Kapsam/öncelik değişince — **kullanıcı onayıyla**, Karar günlüğüne satır ekleyerek                      |
| `DESIGN.md`       | Her UI işinden önce                                                 | Yeni renk/font/bileşen gerekince — **kullanıcı onayıyla**                                               |
| `ARCHITECTURE.md` | Yeni modül/sayfa/servis eklerken, nereye ne koyacağını bilmediğinde | Klasör yapısı, teknoloji, veri modeli, dış servis veya önemli bir karar değişince — **kendin güncelle** |
| `AGENTS.md`       | Her oturumda (otomatik)                                             | Kullanıcı yeni bir çalışma kuralı koyduğunda                                                            |

Dosyaların tamamını her seferinde okuma; işle ilgili bölümü oku.
`PRD.md` ve `DESIGN.md` yazıldı; DESIGN.md kilitli (design-lock). Yerel, git dışı notlar: `SKILL-YAPILACAKLAR.md`, `docs/references/`.

## Komutlar

```
Kurulum : npm install
Geliştir: npm run dev            (http://localhost:5173)
Test    : npm test               (vitest, tek sefer) · npm run test:unit (izleme modu)
Tip     : npm run check          (svelte-check)
Build   : npm run build          · önizleme: npm run preview
Lint    : npm run lint           (prettier --check + eslint)
Biçim   : npm run format         (prettier --write .)
```

## Çalışma şekli

- İşe başlamadan isteği PRD ile karşılaştır. PRD'de olmayan veya "Kapsam dışı"nda olan bir şey istendiyse belirt ve sor.
- Küçük, doğrulanabilir adımlarla ilerle. "Bitti" demeden önce çalıştır: test, build veya uygulamayı açarak.
- Var olan desenleri takip et; yeni bir kütüphane veya desen getirmeden önce sor ve kararı ARCHITECTURE.md'ye yaz.
- Belirsiz bir durumda tahmin etme, sor.

## Kod kuralları

- Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`) kullan; eski `export let` / `$:` sözdizimini kullanma.
- TypeScript zorunlu (`<script lang="ts">`). Paylaşılan kod `src/lib/` altında, `#lib/...` ile içe aktarılır (SvelteKit 3: `$lib` kaldırıldı). `.ts` modüllerinde uzantıyı yaz: `#lib/viewport.ts`.
- Biçim Prettier'a ait (sekme girinti, tek tırnak); her Edit/Write sonrası hook otomatik biçimlendirir.
- Animasyon/render döngüleri `requestAnimationFrame` ile; ekran dışı videolar durdurulur (performans).
- `prefers-reduced-motion` desteklenir: hareket azaltılınca sürükleme ataleti ve otomatik oynatma kapanır.

## Tasarım sistemi

- Tek kaynak: `DESIGN.md` · Token dosyası: `src/lib/styles/tokens.css` (DESIGN.md kilitlenince üretilecek)
- design-lock modu: `.design-lock.json` (palette / strict — kullanıcı seçecek)
- UI'da DESIGN.md'de olmayan renk, font veya ölçü kullanma; ham değer yerine token kullan.
- Yeni değer gerekiyorsa sor; onay gelirse önce DESIGN.md'yi (değişiklik günlüğüyle), sonra token dosyasını güncelle.
- unslop'un renk, font, boşluk veya token değişiklikleri DESIGN.md değişikliğidir: önce yönü ve değişiklik listesini kullanıcıya onaylat, sonra DESIGN.md'yi ve token dosyasını güncelle, en son kodu değiştir. DESIGN.md henüz kilitlenmediyse unslop'un yönünü DESIGN.md'yi oluşturmak için kullan.

## Dokümanları güncel tutma

Yapıyı değiştiren bir işi bitirdiğinde (yeni klasör/modül, yeni bağımlılık, veri modeli değişikliği, yeni dış servis, önemli bir karar):

1. `ARCHITECTURE.md`'nin ilgili bölümünü güncelle.
2. Kontrol et: `python .claude/skills/project-docs/scripts/docs_check.py`
3. Kullanıcıya hangi dokümanı neden güncellediğini bir satırla söyle.

## Yapılmayacaklar

- Gizli değişkenler `.env`'de; `.env`'yi okuma. Gereken değişken **adlarını** `.env.example`'a yaz.
- Gizli bilgileri (API anahtarı, şifre, token) koda, dokümanlara veya sohbete yazma.
- `.claude/` altındaki ayar, skill ve hook dosyalarını düzenleme (proje-koruma engeller); gerekiyorsa komutu kullanıcıya ver.
- `git push --force`, geçmişi yeniden yazma, toplu dosya silme gibi geri dönüşü zor işlemleri sormadan yapma.
- PRD veya DESIGN.md'yi kullanıcı onayı olmadan değiştirme.
