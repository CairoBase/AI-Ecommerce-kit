# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · **Français** · [Español](README.es.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Türkçe](README.tr.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Un kit de démarrage e-commerce open source conçu pour les outils de programmation par IA. Choisissez le pays, l'activité, les langues, la devise, les moyens de paiement et de livraison, et obtenez une boutique fonctionnelle contenant uniquement ces éléments.

**Statut : début du développement.** Une boutique pour l'Arabie saoudite ou l'Égypte fonctionne en local, avec paiement à la livraison et espace d'administration. Le paiement en ligne, les transporteurs et la CLI ne sont pas encore prêts. Le plan complet est dans [IDEA.md](../../IDEA.md) (en arabe).

## Essayer

Nécessite Node.js 22 ou plus récent. La base de données est incluse ; laissez-la tourner dans un second terminal.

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

Le mot de passe d'administration est dans `apps/store/.env`. Ouvrez http://localhost:3000.

## Confiez-nous votre boutique

Le kit est gratuit. Si vous préférez ne pas gérer de serveurs, [CairoBase](https://cairobase.com) propose des offres payantes :

- **Suivi mensuel :** hébergement, mises à jour, sauvegardes et assistance pour votre boutique.
- **Boutique hébergée :** nous installons et exploitons votre boutique pour un abonnement mensuel, sans travail technique de votre part.

[**Contacter CairoBase**](https://cairobase.com/en/contact/)

## Pourquoi

Créer une boutique avec l'IA consomme des tokens pour régénérer toujours le même code : panier, commandes, stock, paiement et administration. AI Ecommerce Kit fournit ces éléments prêts à l'emploi ; l'IA ne sert plus qu'à ce qui rend chaque boutique différente.

## Fonctionnement prévu

1. Une CLI vous demande ce dont votre boutique a besoin.
2. Elle assemble le projet avec du code ordinaire, sans consommer de tokens d'IA.
3. Vos choix sont enregistrés dans `store.config.ts`, et `AGENTS.md` indique aux outils d'IA où tout se trouve.
4. Vous personnalisez à partir d'une boutique qui fonctionne.

## Pays et langues prévus

Première version : Arabie saoudite, puis Égypte, en arabe et en anglais, pour les boutiques d'électronique.

- **Pays (22) :** Égypte, Arabie saoudite, Émirats arabes unis, Koweït, Qatar, Maroc, États-Unis, Royaume-Uni, Allemagne, France, Espagne, Italie, Turquie, Canada, Mexique, Brésil, Inde, Indonésie, Chine, Japon, Russie, Australie
- **Langues (13) :** anglais, arabe, français, espagnol, allemand, italien, turc, portugais brésilien, russe, hindi, indonésien, chinois simplifié, japonais

Consultez la [feuille de route](../../docs/COUNTRIES.md) pour les devises, les moyens de paiement et l'ordre des travaux.

## Technologies

Next.js · Node.js · TypeScript · PostgreSQL

## Contribuer

Votre connaissance des règles locales de paiement, de livraison et de fiscalité est particulièrement bienvenue. Voir [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Crédits

Créé par [CairoBase](https://cairobase.com).

## Licence

[MIT](../../LICENSE)
