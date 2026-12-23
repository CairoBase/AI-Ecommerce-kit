# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Türkçe](README.tr.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · **Bahasa Indonesia** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Starter kit e-commerce open source yang dirancang untuk alat pemrograman AI. Pilih negara, jenis usaha, bahasa, mata uang, metode pembayaran dan pengiriman, lalu dapatkan toko siap jalan yang hanya berisi bagian-bagian itu.

**Status: pengembangan awal.** Toko untuk Arab Saudi atau Mesir sudah berjalan secara lokal, dengan bayar di tempat dan panel admin. Pembayaran online, kurir, dan CLI belum siap. Rencana lengkapnya ada di [IDEA.md](../../IDEA.md) (bahasa Arab).

## Coba

Memerlukan Node.js 22 atau lebih baru. Database sudah disertakan; biarkan berjalan di terminal kedua.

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

Kata sandi admin ada di `apps/store/.env`. Buka http://localhost:3000.

## Biar kami yang mengelola toko Anda

Kit ini gratis. Jika Anda tidak ingin mengelola server, [CairoBase](https://cairobase.com) menawarkan paket berbayar:

- **Perawatan bulanan:** hosting, pembaruan, pencadangan, dan dukungan untuk toko Anda.
- **Toko terkelola:** kami menyiapkan dan menjalankan toko Anda dengan biaya bulanan, tanpa pekerjaan teknis dari pihak Anda.

[**Hubungi CairoBase**](https://cairobase.com/en/contact/)

## Mengapa

Membangun toko dengan AI menghabiskan token untuk membuat ulang kode yang sama: keranjang, pesanan, stok, checkout, dan admin. AI Ecommerce Kit menyediakan bagian itu dalam keadaan siap pakai, sehingga AI hanya diperlukan untuk hal yang membedakan toko Anda.

## Cara kerjanya nanti

1. CLI menanyakan apa yang dibutuhkan toko Anda.
2. CLI merakit proyek dengan kode biasa, tanpa memakai token AI.
3. Pilihan Anda disimpan di `store.config.ts`, dan `AGENTS.md` memberi tahu alat AI letak setiap bagian.
4. Anda mulai menyesuaikan dari toko yang sudah berjalan.

## Negara dan bahasa yang direncanakan

Versi pertama: Arab Saudi, lalu Mesir, dalam bahasa Arab dan Inggris, untuk toko elektronik.

- **Negara (22):** Mesir, Arab Saudi, Uni Emirat Arab, Kuwait, Qatar, Maroko, Amerika Serikat, Inggris Raya, Jerman, Prancis, Spanyol, Italia, Turki, Kanada, Meksiko, Brasil, India, Indonesia, Tiongkok, Jepang, Rusia, Australia
- **Bahasa (13):** Inggris, Arab, Prancis, Spanyol, Jerman, Italia, Turki, Portugis (Brasil), Rusia, Hindi, Indonesia, Tionghoa (Sederhana), Jepang

Lihat [peta jalan](../../docs/COUNTRIES.md) untuk mata uang, metode pembayaran, dan urutan pengerjaan.

## Teknologi

Next.js · Node.js · TypeScript · PostgreSQL

## Berkontribusi

Pengetahuan tentang aturan pembayaran, pengiriman, dan pajak setempat sangat kami harapkan. Lihat [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Kredit

Dibuat oleh [CairoBase](https://cairobase.com).

## Lisensi

[MIT](../../LICENSE)
