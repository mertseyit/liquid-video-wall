# Refract — Ürün Gereksinimleri (PRD)

> Ne yapıyoruz, kimin için, ne yapmıyoruz. Ürün kararlarının tek kaynağı.
> Kapsam değişirse önce bu dosya güncellenir (Karar günlüğüne satır eklenir), sonra kod.
> Son güncelleme: 2026-12-12 · Kaynak: `docs/superpowers/specs/2026-12-12-hero-video-wall-design.md` (onaylı)

## 1. Özet

Refract, kısa döngü videoları liquid-glass karolardan oluşan, sürüklenerek gezilen küremsi bir duvarda sergileyen çok sayfalı bir video arşivi sitesidir.

## 2. Problem

Kısa, atmosferik videolar genelde düz ızgaralarda ya da sonsuz akışlarda kaybolur. Refract onları
dokunsal, keşfetmeye davet eden bir yüzeyde sunar: ziyaretçi bir listeyi kaydırmak yerine bir duvarda dolaşır.

## 3. Hedef kullanıcılar

| Kullanıcı | Kim                                                      | Ne istiyor                                             | Teknik seviye |
| --------- | -------------------------------------------------------- | ------------------------------------------------------ | ------------- |
| Birincil  | Masaüstünde sakin, atmosferik kısa videolara göz atanlar | Keşfetmek, beğendiği videoyu açıp izlemek              | Düşük         |
| İkincil   | Tasarımcılar / geliştiriciler                            | Liquid-glass + WebGL etkisini bir vitrin olarak görmek | Yüksek        |

## 4. Değer önerisi ve fark

Gerçek kırılma ve küre eğrisi olan cam duvar: CSS glassmorphism kopyalarından farklı olarak videolar
camın kenarında kırılır, duvar sürüklendikçe karolar küre yüzeyinden kayar.

## 5. Özellikler

| #   | Özellik                                    | Öncelik | Kabul ölçütü                                                                                     |
| --- | ------------------------------------------ | ------- | ------------------------------------------------------------------------------------------------ |
| F1  | Ortalı, açık temalı liquid-glass hero      | P0      | Portfolyo referansıyla aynı his; akışkan zemin; "Explore the wall" duvara kaydırır               |
| F2  | Küremsi, sonsuz, sürüklenebilir video wall | P0      | Kenarlar bükülüp küçülür; atalet; cam kenarda kırılma + renk sapması; 1440×900 Chrome'da ~60 fps |
| F3  | Karoya tıklayınca video sayfası            | P0      | <5px hareketle bırakınca `/video/[slug]` açılır; sürükleme sonunda açılmaz                       |
| F4  | Dar ekran uyarısı                          | P0      | 900px altında sadece uyarı; three.js ve videolar yüklenmez                                       |
| F5  | Kategori, hakkında, video detay sayfaları  | P1      | Bu fazda yer tutucu; gerçek tasarım sonraki fazda                                                |

## 6. Ana kullanıcı akışları

1. **Keşif:** Ana sayfa → hero → "Explore the wall" → duvarı sürükleyerek gezme.
2. **İzleme:** Duvarda bir karoya tıklama → video sayfası.
3. **Telefon:** Siteyi açma → "Best on a bigger screen." uyarısı.

## 7. Kapsam dışı (bilerek yapmıyoruz)

- Telefon desteği (sadece uyarı).
- Koyu tema.
- Arama, filtre, hesap/giriş, video yükleme, CMS, yorum.
- Çoklu dil (site İngilizce).

## 8. Başarı ölçütleri

- Duvarı sürüklerken ortalama kare süresi ≤ 16.7ms (kullanıcının dizüstüsünde, Chrome).
- Sürükleme sırasında 50ms'den uzun görev yok.

## 9. Kısıtlar

- **Platform:** Masaüstü ve tablet tarayıcıları (güncel Chrome, Safari, Firefox); genişlik ≥ 900px.
- **Dil / bölge:** İngilizce arayüz.
- **Süre / bütçe:** Belirtilmedi.
- **Yasal:** Videolar Pexels lisansıyla; kaynaklar `static/videos/CREDITS.md`'de.
- **Entegrasyonlar:** Yok.

## 10. Gelir modeli

Yok (vitrin / kişisel proje).

## 11. Pazar ve SEO bilgisi

- **Pazar / sektör:** Video galerisi / yaratıcı vitrin.
- **Anahtar kelimeler:** liquid glass, video wall, ambient loops, video archive.
- **Rakip siteler:** —
- **Marka sesi:** Sakin, şiirsel, kısa cümleler.

## 12. Açık sorular

- [ ] Videoların uzun vadeli kaynağı ve barındırma yeri (şimdilik `static/videos`, Pexels).
- [ ] Yayın platformu (adapter).
- [ ] Kategori ve hakkında sayfalarının içeriği.

## 13. Karar günlüğü

| Tarih      | Karar                                            | Neden                                     |
| ---------- | ------------------------------------------------ | ----------------------------------------- |
| 2026-12-12 | İlk sürüm, onaylı tasarım dokümanından türetildi | Kullanıcı içerik kararlarını AI'a bıraktı |
| 2026-12-12 | Telefonlarda site çalışmaz, uyarı gösterilir     | Kullanıcı kararı                          |
