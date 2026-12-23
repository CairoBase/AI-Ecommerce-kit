# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Türkçe](README.tr.md) · **Português (Brasil)** · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Um kit inicial de e-commerce de código aberto, feito para ferramentas de programação com IA. Escolha país, tipo de negócio, idiomas, moeda, formas de pagamento e envio, e receba uma loja funcional contendo apenas essas partes.

**Status: planejamento.** Ainda não há código utilizável. O plano completo está em [IDEA.md](../../IDEA.md) (em árabe).

## Por quê

Criar lojas com IA gasta tokens gerando sempre o mesmo código: carrinho, pedidos, estoque, checkout e administração. O AI Ecommerce Kit oferece essas partes prontas, e a IA só é necessária para o que diferencia cada loja.

## Como vai funcionar

1. Uma CLI pergunta o que sua loja precisa.
2. Ela monta o projeto com código comum, sem gastar tokens de IA.
3. Suas escolhas ficam salvas em `store.config.ts`, e o `AGENTS.md` mostra às ferramentas de IA onde está cada coisa.
4. Você personaliza a partir de uma loja que já funciona.

## Países e idiomas planejados

Primeira versão: Egito e Arábia Saudita, em árabe e inglês, para lojas de moda e eletrônicos.

- **Países (22):** Egito, Arábia Saudita, Emirados Árabes Unidos, Kuwait, Catar, Marrocos, Estados Unidos, Reino Unido, Alemanha, França, Espanha, Itália, Turquia, Canadá, México, Brasil, Índia, Indonésia, China, Japão, Rússia, Austrália
- **Idiomas (13):** inglês, árabe, francês, espanhol, alemão, italiano, turco, português (Brasil), russo, hindi, indonésio, chinês simplificado, japonês

Veja o [roadmap](../../docs/COUNTRIES.md) para moedas, formas de pagamento e ordem de trabalho.

## Tecnologias

Next.js · Node.js · TypeScript · PostgreSQL

## Como contribuir

Conhecimento sobre regras locais de pagamento, envio e impostos é especialmente bem-vindo. Veja [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Créditos

Criado por [CairoBase](https://cairobase.com).

## Licença

[MIT](../../LICENSE)
