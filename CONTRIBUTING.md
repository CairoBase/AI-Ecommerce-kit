# Contributing

Issues and pull requests are welcome in Arabic or English. Code, identifiers and commit messages are in English.

The project is young, so please open an issue before writing a large change.

## What you can add

| Contribution | Location | What to provide |
|---|---|---|
| Country | `presets/countries/` | Currency, tax, address format, regions, phone format |
| Business type | `presets/businesses/` | Product attributes and page sections |
| Language | `packages/locales/` | Translations and text direction |
| Payment gateway | `packages/payments/` | An adapter for the shared payment interface, with tests |
| Shipping carrier | `packages/shipping/` | An adapter for the shared shipping interface, with tests |

The planned countries and languages are listed in [docs/COUNTRIES.md](docs/COUNTRIES.md).

A new country also needs:

- a config in `apps/store/examples/`
- an entry in `packages/cli/src/options.js` and `packages/cli/src/template.js`, so the create command offers it

## README translations

`README.md` (English) is the source, and translations are in `docs/i18n/`. The translations were drafted with AI, so corrections from native speakers are very welcome.

## Work on the kit

```sh
git clone https://github.com/CairoBase/AI-Ecommerce-kit.git
cd AI-Ecommerce-kit
npm install
npm run setup
npm run dev:local
```

The kit runs as the Saudi store. To run Egypt, copy `apps/store/examples/egypt.config.ts` over `apps/store/store.config.ts`, and do not commit that change.

## Before opening a pull request

Run `npm test` and `npm run typecheck`. [AGENTS.md](AGENTS.md) maps the code and has step-by-step recipes.

## Rules

- Adding a country, gateway or carrier must not require changes to the core.
- Cite an official source and a review date for tax and legal rules.
- Store money as integers in the currency's smallest unit.
- Calculate prices and totals on the server.
- Mark an order paid only after verifying the gateway's webhook signature. Repeated webhooks must have no further effect.
- Never commit API keys, credentials or real customer data. Use sandbox accounts for testing.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
