# Refract — Design System

> Bu projenin TEK tasarım kaynağı. Arayüzde kullanılan her renk, font, ölçü ve bileşen kuralı burada tanımlıdır.
> Burada olmayan bir değer kullanılmaz. Değişiklik gerekiyorsa önce bu dosya güncellenir (kullanıcı onayıyla), sonra kod.
> Kaynak: Kullanıcının portfolyo ekran görüntüsü (`docs/references/portfolio-hero.png`) + liquidglassdesign.com "Liquid Glass Gallery" videosu · Kilitlenme tarihi: 2026-12-12

## Overview

Açık, sakin, havadar bir video arşivi. Soluk mavi akışkan bir zemin üzerinde cam pill'ler ve lacivert
tipografi; altında videoların oynadığı, küre yüzeyine bükülmüş cam karolardan oluşan bir duvar. Masaüstü
ve tablet için; telefonda sadece "daha geniş ekranda açın" uyarısı gösterilir.

## Colors

- **Background** (`--color-bg`, #EEF2F8): Sayfa zemini, duvar zemini
- **Ink** (`--color-ink`, #0F2340): Başlıklar, birincil (koyu) buton zemini, logo
- **Text** (`--color-text`, #3B4B63): Gövde metni
- **Text Muted** (`--color-text-muted`, #5A6A82): Mono etiketler, ikincil metin
- **Accent From** (`--color-accent-from`, #2F5EA8) → **Accent To** (`--color-accent-to`, #7AA3DC): Başlıktaki vurgu gradyanı
- **Success** (`--color-success`, #22A06B): Durum rozetindeki nokta
- **Liquid 1** (`--color-liquid-1`, #6F97CF) · **Liquid 2** (`--color-liquid-2`, #9AB6DE) · **Liquid 3** (`--color-liquid-3`, #C9D8EE): Akışkan zemin tonları, dar ekran uyarısı zemini
- **White** (`--color-white`, #FFFFFF): Koyu buton metni, karo metni, cam parlamaları
- **Glass Surface** (`--glass-surface`, rgba(255, 255, 255, 0.55)): Cam pill ve kart zemini
- **Glass Edge** (`--glass-edge`, rgba(255, 255, 255, 0.8)): Cam kenar çizgisi
- **Shadow** (`--shadow-color`, rgba(15, 35, 64, 0.12) – rgba(15, 35, 64, 0.25)): Lacivert tonlu gölgeler

Koyu tema yok.

## Typography

- **Font (başlık + gövde)**: Plus Jakarta Sans Variable (`--font-sans`) — ağırlıklar 400, 500, 600
- **Font (mono)**: JetBrains Mono (`--font-mono`) — 400; sadece küçük büyük-harf etiketler
- **Ölçek**:
  - Display (`--text-display`): clamp(48px, 8vw, 120px) / 0.95, harf aralığı -0.04em, 600
  - Body (`--text-body`): 18px / 1.5, 400
  - UI (`--text-ui`): 14px / 1.2, 500 (nav, butonlar, rozet)
  - Label (`--text-label`): 11px / 1.2, mono, büyük harf, harf aralığı 0.14em

## Spacing

- **Temel birim**: 4px
- **Ölçek** (`--space-1` … `--space-9`): 4, 8, 12, 16, 24, 32, 48, 64, 96

## Radius & Elevation

- **Radius**: pill `--radius-pill` 999px · kart `--radius-card` 20px · karo: karo genişliğinin ~%12'si (shader'da hesaplanır)
- **Gölgeler**: sm `--shadow-sm` `0 4px 14px rgba(15, 35, 64, 0.12)` · md `--shadow-md` `0 12px 32px rgba(15, 35, 64, 0.18)` · karo `0 18px 40px rgba(15, 35, 64, 0.25)`

## Components

- **Glass pill**: zemin Glass Surface, 1px iç kenar Glass Edge, `backdrop-filter: blur(16px)`, radius pill, gölge sm. Nav grubu, logo, durum rozeti, ikincil buton. Aktif nav öğesi: zemin White %90.
- **Button (primary)**: zemin Ink, metin White, radius pill, yükseklik 44px, yatay padding 20px, UI tipi, sağda `→`.
- **Button (secondary)**: Glass pill ile aynı, metin Ink.
- **Status badge**: Glass pill, solda 6px Success nokta, Text renginde UI tipi.
- **Glass tile (duvar)**: 4:3, yuvarlak köşe, kenarlarda kırılma + renk sapması, üst kenarda ince parlak hat, altta iç gölge, karo gölgesi. Üstte iki mono etiket (White %80), altta başlık (Plus Jakarta 500, White) + alt yazı (White %75).
- **Narrow-screen card**: Glass Surface zemin, Glass Edge kenar, radius kart, gölge md, ortalı içerik.

## Iconography & Imagery

- İkon yok; sadece `→` karakteri.
- Görseller: sakin, doğal döngü videolar (deniz, gökyüzü, şehir, dağ, gece). Doygun neon veya yapay efekt yok.

## Motion

- UI geçişleri 150ms (hover) / 250ms (durum), `ease-out`.
- Duvar: sürükleme ataleti (sürtünme 0.92 / 16ms), hover'da karo ~1.03 ölçek.
- Akışkan zemin: çok yavaş sürüklenme.
- `prefers-reduced-motion`: atalet yok, zemin durağan, videolar poster.

## Guidelines

### Do

- Her renk/font/ölçü için token kullan; shader renkleri de `tokens.ts`'ten gelsin.
- Cam etkisini sadece bileşenlerde (pill, kart, karo) kullan; düz metin bloklarına uygulama.

### Don't

- Mor/neon gradyan, parlayan blob'lar, emoji etiketler, "New ✨" rozetleri.
- Koyu tema veya koyu bölümler.
- Gövde metninde mono font.

## Değişiklik günlüğü

| Tarih      | Değişiklik | Neden |
| ---------- | ---------- | ----- |
| 2026-12-12 | İlk sürüm  | —     |
