# Skill Yapılacakları

> **ÖNCE BUNLAR (UI kodundan önce):**
>
> 1. PRD.md — AI soruları tek tek soracak (project-docs).
> 2. DESIGN.md — kaynak seçimi + kilitleme (design-lock). Referans: liquidglassdesign.com "Liquid Glass Gallery" videosu.
> 3. Claude Code'u bu klasörde yeniden başlat; plugin ve hook'lara güvenmeni isterse onayla.

Kurulan skill'ler için senin yapman gerekenler. Bitince kutuyu işaretle.

## Superpowers <!-- skill:superpowers -->

Rehber: claude-skills/KURULUM.md → Madde 1

- [ ] Claude Code'u proje klasöründe yeniden başlat; ilk açılışta plugin'e güvenmeni isteyebilir, onayla.

## Project Docs <!-- skill:project-docs -->

Rehber: claude-skills/KURULUM.md → Madde 5

- [ ] PRD sorularını cevapla (AI tek tek soracak; ~10 dakika) ve yazılan PRD özetini onayla.
- [ ] Proje git deposu değilse 'git init' yapılmasına izin ver — ARCHITECTURE.md'nin eskiyip eskimediği git geçmişinden kontrol ediliyor.

## Proje Koruma (guard hook) <!-- skill:proje-koruma -->

Rehber: claude-skills/KURULUM.md → Madde 17

- [ ] Engellenen bir işlem gerçekten gerekiyorsa (ör. winget ile ffmpeg kurmak) AI'ın verdiği komutu kendi terminalinde çalıştır.
- [ ] Kuralı kalıcı gevşetmek istersen .claude/skills/proje-koruma/hooks/guard.mjs'i kendin düzenle (AI düzenleyemez).

## Otomatik Biçimlendirme (Prettier hook) <!-- skill:otomatik-bicim -->

Rehber: claude-skills/KURULUM.md → Madde 18

- Senin yapman gereken bir şey yok.

## Design Lock <!-- skill:design-lock -->

Rehber: claude-skills/KURULUM.md → Madde 3

- [ ] DESIGN.md'nin kaynağını seç ve kilitlenmeden önce özeti onayla.
- [ ] Claude Code'u proje klasöründe yeniden başlat; ilk açılışta proje hook'larına güvenmeni isteyebilir, onayla (hook olmadan otomatik kontrol çalışmaz).
- [ ] `docs/design-brief.md` dosyasını doldur (7 soru)

## UI/UX Pro Max <!-- skill:ui-ux-pro-max -->

Rehber: claude-skills/KURULUM.md → Madde 2

- [ ] AI ile logo/ikon/banner üretmek istersen bir Gemini API anahtarı al (https://aistudio.google.com/apikey) ve proje kökündeki .env dosyasına GEMINI_API_KEY=... olarak kendin yaz. Anahtarı sohbete yapıştırma.
- [ ] Üretilen tasarım sistemini (renk/font/stil) gözden geçir, beğenmediğin noktaları söyle.
- [ ] `docs/brand-brief.md` dosyasını doldur (6 soru)

## Unslop <!-- skill:unslop -->

Rehber: claude-skills/KURULUM.md → Madde 6

- [ ] unslop çalıştırıldığında önce bir denetim ve 5 satırlık bir tasarım yönü gösterir, onayını bekler: yönü dikkatle oku, sonradan değiştirmek her şeyi baştan yaptırır.
- [ ] Sayfadaki doğrulanamayan iddiaları ('10.000+ ekip kullanıyor' gibi) soracak; gerçek olanları onayla, gerisi kaldırılır.

## Web Interface Guidelines (Vercel) <!-- skill:web-design-guidelines -->

Rehber: claude-skills/KURULUM.md → Madde 16

- Senin yapman gereken bir şey yok.
