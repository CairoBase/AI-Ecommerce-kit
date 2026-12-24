# AI Ecommerce Kit: open-source Next.js, Node.js and PostgreSQL starter

**English** · [العربية](docs/i18n/README.ar.md) · [Français](docs/i18n/README.fr.md) · [Español](docs/i18n/README.es.md) · [Deutsch](docs/i18n/README.de.md) · [Italiano](docs/i18n/README.it.md) · [Türkçe](docs/i18n/README.tr.md) · [Português (Brasil)](docs/i18n/README.pt-BR.md) · [Русский](docs/i18n/README.ru.md) · [हिन्दी](docs/i18n/README.hi.md) · [Bahasa Indonesia](docs/i18n/README.id.md) · [简体中文](docs/i18n/README.zh-CN.md) · [日本語](docs/i18n/README.ja.md)

An open-source e-commerce starter kit built for AI coding tools. Pick your country, business type, languages, currency, payment and shipping methods, and get a working store containing only those parts.

**Status: early development.** A store for Saudi Arabia or Egypt runs locally, with cash on delivery and an admin area. Online payments and carriers are not ready yet. The full plan is in [IDEA.md](IDEA.md) (Arabic).

## Try it

Needs Node.js 22 or later. The database is included.

```sh
npx create-ai-ecommerce-kit my-store --country sa --yes
cd my-store
npm run dev:local
```

Open http://localhost:3000. Your admin password is in `apps/store/.env`.

For Egypt, use `--country eg`. Leave out `--yes` to be asked instead.

## Fast, flexible and right-to-left

- **Fast:** home, category and product pages are cached and refresh when you edit a product. Uploaded pictures are resized for each screen.
- **Flexible:** choose a theme (`emerald`, `cobalt` or `night`) and arrange the home page in the admin area, with a live preview, scheduling and version history.
- **Admin area:** a dashboard you arrange by dragging, sales and search reports, customer profiles, bulk order and stock changes, CSV export, instant search with Ctrl+K, and dark mode.
- **Right-to-left:** one stylesheet serves Arabic and English, and a test rejects styles that only work in one direction.

## Let us run your store

The kit is free. If you would rather not manage servers, [CairoBase](https://cairobase.com) offers paid plans:

- **Monthly care:** hosting, updates, backups and support for your store.
- **Hosted store:** we set up and run your store for a monthly fee, with no technical work on your side.

[**Contact CairoBase**](https://cairobase.com/en/contact/)

## Why

People building stores with AI spend tokens regenerating the same cart, orders, inventory, checkout and admin code. AI Ecommerce Kit provides those parts ready-made, so AI is only needed for what makes each store different.

## How it will work

1. A CLI asks what your store needs.
2. It assembles the project with ordinary code, using no AI tokens.
3. Your choices are saved in `store.config.ts`, and `AGENTS.md` tells AI tools where everything lives.
4. You customise from a working store.

## Planned countries and languages

First version: Saudi Arabia, then Egypt, in Arabic and English, for electronics stores.

- **Countries (22):** Egypt, Saudi Arabia, United Arab Emirates, Kuwait, Qatar, Morocco, United States, United Kingdom, Germany, France, Spain, Italy, Türkiye, Canada, Mexico, Brazil, India, Indonesia, China, Japan, Russia, Australia
- **Languages (13):** English, Arabic, French, Spanish, German, Italian, Turkish, Brazilian Portuguese, Russian, Hindi, Indonesian, Simplified Chinese, Japanese

See the [roadmap](docs/COUNTRIES.md) for currencies, payment methods and order of work.

## Stack

Next.js · Node.js · TypeScript · PostgreSQL

## Contributing

Knowledge of local payment, shipping and tax rules is especially welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Created by [CairoBase](https://cairobase.com).

## License

[MIT](LICENSE)
