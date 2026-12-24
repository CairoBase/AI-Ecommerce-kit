# create-ai-ecommerce-kit

Creates a Next.js and PostgreSQL store with only the parts you choose. It uses ordinary code, so it spends no AI tokens.

```sh
npx create-ai-ecommerce-kit my-store
```

Without questions, for scripts and AI agents:

```sh
npx create-ai-ecommerce-kit my-store --country sa --yes
cd my-store
npm run dev:local
```

The store opens at http://localhost:3000 with demo products. The database is included. The admin is at `/admin`, and its password is in `apps/store/.env`.

## Options

| Option | Values | Default |
|---|---|---|
| `--country` | `sa` (Saudi Arabia), `eg` (Egypt) | asked; required with `--yes` |
| `--lang` | `ar`, `en`, or both. The first is the default language | `ar,en` |
| `--theme` | `emerald` (green), `cobalt` (blue), `night` (dark) | `emerald` |
| `--name` | Store name | Electronics Store |
| `--yes` | Ask nothing and use defaults | |
| `--no-install` | Do not run `npm install` | |

Every store currently includes electronics product fields, cash on delivery and flat-rate shipping. Online payments and carriers are not available yet.

Shipping prices and fees are examples. Set your own in `apps/store/store.config.ts`.

## Credits

Created by [CairoBase](https://cairobase.com). Want it hosted and maintained for you? [Contact us](https://cairobase.com/en/contact/).
