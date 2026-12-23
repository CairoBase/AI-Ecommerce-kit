# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · **Deutsch** · [Italiano](README.it.md) · [Türkçe](README.tr.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Ein Open-Source-Starterkit für E-Commerce, entwickelt für KI-Programmierwerkzeuge. Wähle Land, Branche, Sprachen, Währung, Zahlungs- und Versandarten und erhalte einen funktionierenden Shop, der nur diese Teile enthält.

**Status: frühe Entwicklung.** Ein Shop für Saudi-Arabien oder Ägypten läuft lokal, mit Zahlung per Nachnahme und Verwaltungsbereich. Online-Zahlungen, Versanddienste und das CLI sind noch nicht fertig. Der vollständige Plan steht in [IDEA.md](../../IDEA.md) (auf Arabisch).

## Ausprobieren

Benötigt Node.js 22 oder neuer. Die Datenbank ist enthalten; lass sie in einem zweiten Terminal laufen.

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

Das Admin-Passwort steht in `apps/store/.env`. Öffne http://localhost:3000.

## Wir betreiben deinen Shop

Das Kit ist kostenlos. Wenn du keine Server verwalten möchtest, bietet [CairoBase](https://cairobase.com) kostenpflichtige Pakete an:

- **Monatliche Betreuung:** Hosting, Updates, Backups und Support für deinen Shop.
- **Gehosteter Shop:** Wir richten deinen Shop ein und betreiben ihn gegen eine monatliche Gebühr, ohne technischen Aufwand für dich.

[**CairoBase kontaktieren**](https://cairobase.com/en/contact/)

## Warum

Wer Shops mit KI baut, verbraucht Tokens, um immer wieder denselben Code für Warenkorb, Bestellungen, Lager, Kasse und Verwaltung zu erzeugen. AI Ecommerce Kit liefert diese Teile fertig, sodass KI nur noch für das gebraucht wird, was einen Shop besonders macht.

## So wird es funktionieren

1. Ein CLI fragt, was dein Shop braucht.
2. Es setzt das Projekt mit gewöhnlichem Code zusammen, ohne KI-Tokens zu verbrauchen.
3. Deine Auswahl wird in `store.config.ts` gespeichert, und `AGENTS.md` zeigt KI-Werkzeugen, wo alles liegt.
4. Du passt einen bereits funktionierenden Shop an.

## Geplante Länder und Sprachen

Erste Version: Saudi-Arabien, danach Ägypten, auf Arabisch und Englisch, für Elektronikshops.

- **Länder (22):** Ägypten, Saudi-Arabien, Vereinigte Arabische Emirate, Kuwait, Katar, Marokko, Vereinigte Staaten, Vereinigtes Königreich, Deutschland, Frankreich, Spanien, Italien, Türkei, Kanada, Mexiko, Brasilien, Indien, Indonesien, China, Japan, Russland, Australien
- **Sprachen (13):** Englisch, Arabisch, Französisch, Spanisch, Deutsch, Italienisch, Türkisch, Portugiesisch (Brasilien), Russisch, Hindi, Indonesisch, Chinesisch (vereinfacht), Japanisch

Währungen, Zahlungsarten und Reihenfolge stehen in der [Roadmap](../../docs/COUNTRIES.md).

## Technik

Next.js · Node.js · TypeScript · PostgreSQL

## Mitwirken

Wissen über lokale Zahlungs-, Versand- und Steuerregeln ist besonders willkommen. Siehe [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Credits

Erstellt von [CairoBase](https://cairobase.com).

## Lizenz

[MIT](../../LICENSE)
