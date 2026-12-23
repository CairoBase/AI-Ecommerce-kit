# Guide for AI coding tools

An e-commerce starter kit. One core, plus presets and adapters chosen in `apps/store/store.config.ts`. Read that file first.

## Where things are

| To change | Go to |
|---|---|
| Store name, fees, shipping prices, enabled methods, demo footer | `apps/store/store.config.ts` |
| Tax, regions, phone and address rules | `presets/countries/<code>.ts` |
| Product fields and demo catalogue | `presets/businesses/<name>.ts` |
| Interface text | `packages/locales/<code>.ts` |
| Payment and shipping methods | `packages/payments/`, `packages/shipping/` |
| Money, totals, order statuses, shared types | `packages/core/src/` |
| Tables and queries | `packages/db/src/` |
| Pages | `apps/store/app/[locale]/` |
| Form handlers | `apps/store/lib/actions.ts`, `apps/store/lib/admin-actions.ts` |
| Uploaded pictures | `apps/store/lib/upload.ts`, `apps/store/app/images/` |
| Search engine data | `apps/store/lib/site.ts`, `apps/store/app/sitemap.ts`, `apps/store/app/robots.ts` |
| Styles | `apps/store/app/globals.css` |

## Commands

- `npm run setup`: creates `apps/store/.env` with random secrets. Run once.
- `npm run dev:local`: starts a local database, updates it, adds demo products and starts the store on port 3000. Needs no other setup.
- `npm test`: core and order tests. Needs no database.
- `npm run typecheck`
- `npm run build`
- `npm run db:generate`: creates a migration after editing `packages/db/src/schema.ts`. Never edit a migration that has been released.

## Rules

- Money is an integer in the currency's smallest unit. Use `toMinor`, `toMajor` and `formatMoney`; never use floats.
- Prices include tax. Calculate totals with `calculateTotals`, on the server, from database prices.
- Stock and orders change only through `placeOrder`, `changeOrderStatus` and `updateVariant`.
- Every admin page and admin action calls `requireAdmin` first.
- Nothing specific to a country, business or provider goes in `packages/core`, `packages/db` or `apps/store`, except `store.config.ts`.
- Text the customer sees goes in `packages/locales`, in every language. TypeScript reports missing keys.
- Use logical CSS properties (`margin-inline`, `text-align: start`), so right-to-left layouts work.

## Recipes

**Add a country:** copy a file in `presets/countries/`, change every value, cite an official tax source with a review date, then import it in `store.config.ts`. `presets/test/countries.test.ts` checks it automatically; add phone and address tests beside it.

**Switch country:** change `country` in `store.config.ts`, replace the region codes and prices below it, and use a new database. Saved prices are not converted.

**Add a product field:** add it to `attributes` in the business preset. The admin form and product page pick it up. No migration is needed.

**Add a language:** copy `packages/locales/en.ts`, type it as `Messages`, register it in `packages/locales/index.ts`, and add its code to `locales` in `store.config.ts`. Presets fall back to English for text they do not have.
