# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Türkçe](README.tr.md) · **Português (Brasil)** · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Um kit inicial de e-commerce de código aberto, feito para ferramentas de programação com IA. Escolha país, tipo de negócio, idiomas, moeda, formas de pagamento e envio, e receba uma loja funcional contendo apenas essas partes.

**Status: desenvolvimento inicial.** Uma loja para a Arábia Saudita ou o Egito roda localmente, com pagamento na entrega e painel de administração. Pagamentos online, transportadoras e a CLI ainda não estão prontos. O plano completo está em [IDEA.md](../../IDEA.md) (em árabe).

## Experimente

Requer Node.js 22 ou mais recente. O banco de dados está incluído; deixe-o rodando em um segundo terminal.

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

A senha de administração está em `apps/store/.env`. Abra http://localhost:3000.

## Deixe sua loja com a gente

O kit é gratuito. Se você prefere não administrar servidores, a [CairoBase](https://cairobase.com) oferece planos pagos:

- **Manutenção mensal:** hospedagem, atualizações, backups e suporte para sua loja.
- **Loja hospedada:** configuramos e operamos sua loja por uma mensalidade, sem trabalho técnico da sua parte.

[**Fale com a CairoBase**](https://cairobase.com/en/contact/)

## Por quê

Criar lojas com IA gasta tokens gerando sempre o mesmo código: carrinho, pedidos, estoque, checkout e administração. O AI Ecommerce Kit oferece essas partes prontas, e a IA só é necessária para o que diferencia cada loja.

## Como vai funcionar

1. Uma CLI pergunta o que sua loja precisa.
2. Ela monta o projeto com código comum, sem gastar tokens de IA.
3. Suas escolhas ficam salvas em `store.config.ts`, e o `AGENTS.md` mostra às ferramentas de IA onde está cada coisa.
4. Você personaliza a partir de uma loja que já funciona.

## Países e idiomas planejados

Primeira versão: Arábia Saudita e depois Egito, em árabe e inglês, para lojas de eletrônicos.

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
