# Hero + küremsi video wall — tasarım

Tarih: 2026-12-12 · Durum: onay bekliyor

## Amaç ve neden

Kısa döngü videolardan oluşan bir arşivin ana sayfası. Ziyaretçi açık renkli, liquid glass tarzındaki
bir karşılama alanıyla (hero) karşılaşır, altında videolarla dolu sonsuz bir duvarı sürükleyerek gezer.
Görsel referans: liquidglassdesign.com → "Liquid Glass Gallery" videosu (duvar) ve kullanıcının kendi
portfolyo hero'su (açık tema, ortalı yapı, cam pill navigasyon, Plus Jakarta Sans).

Bu fazın işi: **ana sayfa = hero + video wall**. Site çok sayfalı olacak; diğer sayfalar ayrı fazlarda.

## Hedefler

- Ortalı, açık temalı, liquid glass hero; arkasında yavaş akan açık mavi "sıvı" zemin.
- Altında videodaki gibi **küremsi** duvar: ortadaki karolar büyük ve düz, kenarlara doğru karolar bir
  kürenin yüzeyindeymiş gibi bükülür, küçülür ve geri kaçar. Sürükleyince karolar bu eğrinin üzerinden kayar.
- Her karo cam: yuvarlak köşe, kenarlarda kırılma (refraction), renk sapması (chromatic aberration),
  üst kenarda parlama, altta iç gölge. İçinde sessiz, döngüde oynayan video.
- Karoda: üstte mono etiketler (`RF-01 · SEA` solda, `SELECTED · 2026` sağda), altta büyük başlık + alt yazı.
  Metin karoyla birlikte bükülür.
- Akıcı: 60 fps hedef (orta seviye dizüstü, Chrome/Safari/Firefox güncel sürümler). Doğrulama:
  kullanıcının Windows dizüstüsünde Chrome, DevTools Performance ile sürükleme sırasında kare süresi.

## Hedef olmayanlar (bu faz)

- Video detay sayfasının, kategori ve hakkında sayfalarının gerçek tasarımı (sadece basit yer tutucu sayfalar).
- Arama, filtre, kullanıcı hesabı, video yükleme, CMS, yorum.
- Koyu tema.
- Telefon desteği. Dar ekranlarda site çalışmaz, sadece uyarı gösterilir (bkz. "Dar ekran uyarısı").

## Anti-hedefler (çalışsa bile başarısızlık sayılır)

- Karolar bükülmeden, sadece eğilen düz kartlar gibi görünüyorsa (küre hissi yoksa).
- Sürüklerken takılma, titreme veya fan sesiyle çalışan bir sayfa.
- "AI yapmış" görünen genel bir glassmorphism: mor gradyan, rastgele parlamalar, emoji.

## Yaklaşımlar

|                 | Yaklaşım                                                                                                                                                | Artısı                                                                        | Eksisi                                                                                      |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **1 (seçildi)** | three.js, tek `<canvas>`; karolar alt bölümlü düzlemler, küre eğrisi vertex shader'da, cam efekti fragment shader'da, metin canvas2D ile dokuya basılır | Gerçek bükülme ve kırılma; referansa en yakın; metin karoyla birlikte bükülür | Daha çok kod, ~100 KB ek paket, metin dokudan geldiği için erişilebilirlik ayrıca kurulmalı |
| 2               | CSS 3D dönüşümleri + `<video>` + SVG filtre                                                                                                             | Keskin HTML metin, basit                                                      | Karolar bükülmez, sadece eğilir; video üzerinde kırılma yavaş, Safari/Firefox'ta bozuk      |
| 3               | Karma: WebGL video + HTML metin katmanı                                                                                                                 | Keskin metin                                                                  | HTML metin küre eğrisine uymaz, sürüklerken karodan kayıyor gibi görünür                    |

Kullanıcı 1. yolu seçti.

## Kararlar (kullanıcı)

- Açık tema. Font: Plus Jakarta Sans.
- Hero ortalı yapıda, kullanıcının portfolyo hero'suna benzer.
- Duvar küremsi, videodaki gibi.
- Metinler İngilizce, içeriğe AI karar verir.
- Teknik yol: three.js ile tek tuval (Yaklaşım 1).
- Telefonlarda site çalışmaz; "daha geniş bir ekranda açın" uyarısı çıkar.

## Tasarım sistemi (DESIGN.md'ye girecek özet)

Kaynak: kullanıcının portfolyo ekran görüntüsü, `docs/references/portfolio-hero.png` (design-lock → C).
Renkler gözle çıkarılmış yaklaşık değerlerdir. Hero yerleşimi (nav, rozet, başlık, butonlar) ve sıvı
zeminin görünüşü için de bu görsel esas alınır; tek fark içeriğin ortalı olmasıdır.

**Sıra:** DESIGN.md ve `src/lib/styles/tokens.css` ilk iş olarak bu özetten yazılır ve kilitlenir; bu
dokümanın onayı DESIGN.md özetinin de onayıdır. design-lock hook'u her düzenlemeyi DESIGN.md'ye göre
denetlediği için UI ve shader kodu ondan sonra yazılır. Shader içindeki renkler de token değerlerinden gelir.

- **Renkler:** zemin `#EEF2F8` · mürekkep (başlık/koyu buton) `#0F2340` · metin `#3B4B63` · soluk metin
  `#5A6A82` · vurgu gradyanı `#2F5EA8 → #7AA3DC` · başarı noktası `#22A06B` · sıvı zemin tonları
  `#6F97CF`, `#9AB6DE`, `#C9D8EE` · cam yüzey `rgba(255,255,255,0.55)` + kenar `rgba(255,255,255,0.8)`
  · gölge rengi lacivert tonlu `rgba(15,35,64,0.12–0.25)`.
- **Tipografi:** Plus Jakarta Sans 400/500/600 (gövde, başlık) · JetBrains Mono 400 (küçük etiketler,
  büyük harf, harf aralığı 0.14em). Display: `clamp(48px, 8vw, 120px)`, satır yüksekliği 0.95, harf aralığı -0.04em.
  Gövde 18px / 1.5. Etiket 11px.
- **Ölçüler:** 4px tabanlı boşluk ölçeği (4, 8, 12, 16, 24, 32, 48, 64, 96). Radius: pill 999px,
  kart 20px, karo kenar uzunluğunun ~%12'si.
- **Bileşenler:** cam pill (nav, durum rozeti, ikincil buton), koyu pill buton (birincil), cam karo.
- **design-lock modu:** `palette` (AI'ın seçimi; `strict` istenirse değişir).

## Metinler (AI'ın seçimi, İngilizce)

- Site adı: **Refract** (logo pill'inde "RF").
- Nav (orta, cam pill): `Wall` (aktif) · `Categories` · `About`. Sağda koyu buton: `Explore the wall →` (duvara kaydırır).
- Durum rozeti: `New loops every Friday` · yanında mono etiket: `VIDEO ARCHIVE · VOL. 01`
- Başlık: `Moving pictures,` / `held in glass.` (ikinci satır vurgu gradyanıyla)
- Alt metin: `An open archive of short loops and quiet studies: sea, sky, cities at night. Drag anywhere to wander the wall.`
- Butonlar: `Explore the wall →` (birincil) · `Browse categories` (ikincil)
- Duvar köşe etiketleri (mono): sol alt `REFRACT · LIQUID GLASS ARCHIVE`, sağ alt `DRAG TO EXPLORE`.
- Video başlıkları ve alt yazıları: kısa, şiirsel, referans videodaki başlıkları kopyalamadan özgün.

## Sayfa yapısı

1. **Nav** sabit üstte, cam pill'ler, sayfa kayarken yerinde kalır.
2. **Hero** `100svh`: içerik dikey ve yatay ortalı. Arkasında `LiquidBackground` (ayrı küçük WebGL tuvali,
   yavaş akan açık mavi mermer deseni; düşük çözünürlükte çizilip büyütülür).
3. **Wall** `100svh`, hero'nun hemen altında, sayfanın son bölümü. Üst kenarı hero zeminine yumuşak geçişle bağlanır.

## Video wall — davranış

- **Grid:** sonsuz, iki eksende. Satırlar dönüşümlü olarak yarım karo kaydırılmış. Karo oranı 4:3, aralık
  karo genişliğinin ~%6'sı. Görünen alanı + bir halka dolduracak kadar karo havuzu; sürükledikçe karolar
  modülo ile sarılır, içerik `(sütun, satır)`'dan türetilen sabit bir indeksle video listesinden seçilir
  (komşu karolarda aynı video gelmez).
- **Küre eğrisi:** düz grid koordinatı, ekran merkezine uzaklığa göre yarıçapı R olan bir kürenin yüzeyine
  yansıtılır; perspektif kamera sayesinde kenarlar küçülür ve geri kaçar. Karolar 16×12 alt bölümlü
  düzlem, böylece gerçekten bükülür. R ve kamera alanı, ekran genişliğine göre ayarlanır.
- **Sürükleme:** fare (ve dokunmatik ekranlı dizüstü/tablette parmak) ile iki eksende kaydırma, bırakınca
  ataletle yavaşlama. Fare tekerleği sayfayı kaydırır (duvarı değil); yatay tekerlek/trackpad duvarı yatay
  kaydırır.
- **Hover:** karo hafifçe öne gelir (ölçek ~1.03), imleç el olur. Sürükleme sırasında hover kapalı.
- **Tıklama:** 5px'ten az hareketle bırakılan tıklama `/video/[slug]` sayfasına gider (bu fazda basit yer tutucu).
- **Klavye:** duvar bölgesi odaklanabilir (`tabindex=0`, `aria-label`), ok tuşları duvarı kaydırır.

## Cam shader

Karonun içinde yuvarlak dikdörtgen SDF'i:

- Kenara yakın bant içinde (karo genişliğinin ~%8'i) video dokusu, SDF eğiminden çıkan normal yönünde
  kaydırılarak örneklenir (kırılma). R, G, B kanalları farklı miktarda kaydırılır (renk sapması).
- Üst kenarda ince parlak hat + fresnel tarzı kenar aydınlığı; alt kenarda iç gölge.
- Karonun dışında şeffaf; karonun altına yumuşak lacivert tonlu gölge.
- Metin dokusu (başlık, alt yazı, etiketler) video üstüne kırılmasız bindirilir; başlık altında hafif koyulaştırma.

## Videolar

- 12 kısa döngü klip (sea, sky, city, mountain, night temaları), Pexels'tan (ücretsiz lisans).
  İndirmeden önce kullanıcıdan izin alınır; dosya adları, kaynakları ve boyutları listelenir.
- `static/videos/<slug>.mp4` (H.264, ~640×480, sessiz, ≤2 MB, 6–12 sn) + `static/videos/<slug>.jpg` poster.
- Her video için tek bir `<video>` elemanı ve tek doku; aynı videoyu gösteren karolar dokuyu paylaşır.
  Böylece eşzamanlı çözülen video sayısı en fazla 12.
- Görünen karoların kullanmadığı videolar durdurulur. Duvar ekranda değilse (IntersectionObserver) veya
  sekme gizliyse tüm videolar ve render döngüsü durur.
- **Performans bütçesi (öncelik sırası):** kare hızı, oynayan video sayısından önemlidir. Video dokuları
  sadece yeni kare geldiğinde güncellenir (`requestVideoFrameCallback`, yoksa ~30 fps). Sadece merkeze en
  yakın N karonun videosu oynar (başlangıç N=8), diğer karolar videonun son karesini veya posterini
  gösterir; sürükleme durunca öncelik yeniden hesaplanır. Kare süresi bütçeyi aşarsa sırayla: N düşer,
  çizim çözünürlüğü (DPR) 1.5'e iner.
- Veri: `src/lib/data/videos.ts` → `Video { slug, code, category, title, subtitle, src, poster, year }`.

## Dar ekran uyarısı (kullanıcı kararı)

- Telefonlarda site çalışmaz. Görünüm alanı genişliği **900px'in altındaysa** (AI'ın seçimi) hero ve duvar
  hiç yüklenmez (three.js, videolar ve WebGL dahil); yerine tam ekran, ortalı bir uyarı gösterilir.
- Uyarı, sitenin açık temasıyla: sıvı zemin yerine durağan açık mavi gradyan, ortada cam kart, "RF" logosu,
  başlık `Best on a bigger screen.` ve metin `Refract is a drag-to-explore video wall built for desktop and
tablet. Open this link on a wider screen to step inside.`
- Pencere sonradan genişletilirse (ör. tablet yan çevrildiğinde) site normal şekilde yüklenir; daraltılırsa uyarıya döner.
- Kontrol tarayıcıda, ilk yüklemede yapılır; sunucu tarafında cihaz tahmini yapılmaz.

## Erişilebilirlik ve yedekler

- Tuval `aria-hidden`; aynı videoların bağlantı listesi görsel olarak gizli ama ekran okuyucu ve SEO için DOM'da.
- WebGL yoksa: poster görsellerinden oluşan düz CSS grid, bağlantılarla.
- `prefers-reduced-motion`: atalet yok, sıvı zemin durağan, videolar poster olarak gösterilir.
- Cihaz piksel oranı en fazla 2 ile çizilir.

## Kod yapısı (planlanan)

```
src/lib/styles/tokens.css, global.css
src/lib/data/videos.ts
src/lib/components/SiteNav.svelte, Hero.svelte, LiquidBackground.svelte, VideoWall.svelte, NarrowScreenNotice.svelte
src/lib/wall/grid.ts        # sarma, indeks, satır kaydırma (saf fonksiyonlar)
src/lib/wall/curve.ts       # küre yansıtma (saf fonksiyonlar)
src/lib/wall/inertia.ts     # sürükleme + atalet (saf)
src/lib/wall/tileTexture.ts # canvas2D ile metin dokusu
src/lib/wall/shaders.ts     # vertex/fragment GLSL
src/lib/wall/WallRenderer.ts
src/routes/+page.svelte, +layout.svelte
src/routes/video/[slug]/, categories/, about/  # yer tutucu sayfalar
```

- Yeni bağımlılık: `three` (+ `@types/three`). Threlte kullanılmaz: özel shader'larda doğrudan three daha az katman.
- Testler (Vitest): grid sarma/indeks, küre yansıtma, atalet saf fonksiyonları. Görsel doğrulama tarayıcıda.
- Başta: DESIGN.md + tokens.css (yukarıdaki "Sıra"), PRD.md bu dokümandan türetilir.
- Bitince: `npm run check`, `npm run lint`, `npm test`, `npm run build` temiz; ARCHITECTURE.md güncellenir
  (route adları bu dokümandaki gibi İngilizce: `categories/`, `about/`, `video/[slug]`).

## Uygulayıcıya bırakılanlar

- Shader sabitleri (kırılma miktarı, renk sapması, kenar parlaması), R ve kamera değerleri: referans videoya
  bakarak gözle ayarlanır.
- Video başlıkları/alt yazıları ve Pexels'tan seçilecek klipler (kullanıcı onayıyla indirilir).
- Sıvı zemin shader'ının deseni (portfolyodaki dalgalı mavi zemine benzer).
