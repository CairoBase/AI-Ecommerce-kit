# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · **Italiano** · [Türkçe](README.tr.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Uno starter kit open source per e-commerce, pensato per gli strumenti di programmazione con IA. Scegli paese, tipo di attività, lingue, valuta, metodi di pagamento e spedizione, e ottieni un negozio funzionante che contiene solo quelle parti.

**Stato: sviluppo iniziale.** Un negozio per l'Arabia Saudita o l'Egitto funziona in locale, con pagamento alla consegna e area di amministrazione. Pagamenti online, corrieri e CLI non sono ancora pronti. Il piano completo è in [IDEA.md](../../IDEA.md) (in arabo).

## Provalo

Richiede Node.js 22 o successivo. Il database è incluso; tienilo attivo in un secondo terminale.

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

La password di amministrazione è in `apps/store/.env`. Apri http://localhost:3000.

## Gestiamo noi il tuo negozio

Il kit è gratuito. Se preferisci non gestire server, [CairoBase](https://cairobase.com) offre piani a pagamento:

- **Assistenza mensile:** hosting, aggiornamenti, backup e supporto per il tuo negozio.
- **Negozio ospitato:** configuriamo e gestiamo il tuo negozio per un canone mensile, senza lavoro tecnico da parte tua.

[**Contatta CairoBase**](https://cairobase.com/en/contact/)

## Perché

Creare negozi con l'IA consuma token per rigenerare sempre lo stesso codice: carrello, ordini, magazzino, pagamento e amministrazione. AI Ecommerce Kit fornisce queste parti già pronte, così l'IA serve solo per ciò che rende diverso ogni negozio.

## Come funzionerà

1. Una CLI chiede di cosa ha bisogno il tuo negozio.
2. Assembla il progetto con codice normale, senza consumare token di IA.
3. Le tue scelte vengono salvate in `store.config.ts`, e `AGENTS.md` indica agli strumenti di IA dove si trova ogni cosa.
4. Personalizzi partendo da un negozio già funzionante.

## Paesi e lingue previsti

Prima versione: Arabia Saudita, poi Egitto, in arabo e inglese, per negozi di elettronica.

- **Paesi (22):** Egitto, Arabia Saudita, Emirati Arabi Uniti, Kuwait, Qatar, Marocco, Stati Uniti, Regno Unito, Germania, Francia, Spagna, Italia, Turchia, Canada, Messico, Brasile, India, Indonesia, Cina, Giappone, Russia, Australia
- **Lingue (13):** inglese, arabo, francese, spagnolo, tedesco, italiano, turco, portoghese brasiliano, russo, hindi, indonesiano, cinese semplificato, giapponese

Consulta la [roadmap](../../docs/COUNTRIES.md) per valute, metodi di pagamento e ordine dei lavori.

## Tecnologie

Next.js · Node.js · TypeScript · PostgreSQL

## Contribuire

È particolarmente gradita la conoscenza delle regole locali su pagamenti, spedizioni e tasse. Vedi [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Crediti

Creato da [CairoBase](https://cairobase.com).

## Licenza

[MIT](../../LICENSE)
