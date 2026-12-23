# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · **Türkçe** · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Yapay zekâ kodlama araçları için tasarlanmış açık kaynaklı bir e-ticaret başlangıç kiti. Ülkenizi, iş türünüzü, dilleri, para birimini, ödeme ve kargo yöntemlerini seçin; yalnızca bu parçaları içeren çalışan bir mağaza edinin.

**Durum: erken geliştirme.** Suudi Arabistan veya Mısır için bir mağaza, kapıda ödeme ve yönetim paneliyle yerel olarak çalışıyor. Çevrimiçi ödeme, kargo şirketleri ve CLI henüz hazır değil. Planın tamamı [IDEA.md](../../IDEA.md) dosyasında (Arapça).

## Deneyin

Node.js 22 veya üstü gerekir. Veritabanı dahildir; ikinci bir terminalde açık bırakın.

```sh
git clone https://github.com/CairoBase/AI-Ecommerce-kit.git
cd AI-Ecommerce-kit
npm install
npm run setup
npm run db          # second terminal
npm run db:migrate
npm run db:seed
npm run dev
```

Yönetici parolası `apps/store/.env` dosyasındadır. http://localhost:3000 adresini açın.

## Mağazanızı biz yönetelim

Kit ücretsizdir. Sunucu yönetmek istemiyorsanız [CairoBase](https://cairobase.com) ücretli planlar sunar:

- **Aylık bakım:** mağazanız için barındırma, güncelleme, yedekleme ve destek.
- **Barındırılan mağaza:** aylık ücret karşılığında mağazanızı kurar ve işletiriz; teknik işlerle uğraşmazsınız.

[**CairoBase ile iletişime geçin**](https://cairobase.com/en/contact/)

## Neden

Yapay zekâ ile mağaza kuranlar; sepet, sipariş, stok, ödeme ve yönetim kodunu tekrar tekrar üretmek için token harcıyor. AI Ecommerce Kit bu parçaları hazır sunar, böylece yapay zekâ yalnızca mağazanızı farklı kılan kısımlar için gerekir.

## Nasıl çalışacak

1. Bir CLI, mağazanızın neye ihtiyacı olduğunu sorar.
2. Projeyi yapay zekâ tokenı harcamadan, sıradan kodla birleştirir.
3. Seçimleriniz `store.config.ts` dosyasına kaydedilir; `AGENTS.md` ise yapay zekâ araçlarına her şeyin yerini gösterir.
4. Özelleştirmeye çalışan bir mağazadan başlarsınız.

## Planlanan ülkeler ve diller

İlk sürüm: önce Suudi Arabistan, ardından Mısır; Arapça ve İngilizce, elektronik mağazaları için.

- **Ülkeler (22):** Mısır, Suudi Arabistan, Birleşik Arap Emirlikleri, Kuveyt, Katar, Fas, Amerika Birleşik Devletleri, Birleşik Krallık, Almanya, Fransa, İspanya, İtalya, Türkiye, Kanada, Meksika, Brezilya, Hindistan, Endonezya, Çin, Japonya, Rusya, Avustralya
- **Diller (13):** İngilizce, Arapça, Fransızca, İspanyolca, Almanca, İtalyanca, Türkçe, Brezilya Portekizcesi, Rusça, Hintçe, Endonezce, Basitleştirilmiş Çince, Japonca

Para birimleri, ödeme yöntemleri ve çalışma sırası için [yol haritasına](../../docs/COUNTRIES.md) bakın.

## Teknolojiler

Next.js · Node.js · TypeScript · PostgreSQL

## Katkıda bulunma

Yerel ödeme, kargo ve vergi kuralları hakkındaki bilginiz özellikle değerlidir. Bkz. [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Emeği geçenler

[CairoBase](https://cairobase.com) tarafından oluşturuldu.

## Lisans

[MIT](../../LICENSE)
