# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · **Español** · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Türkçe](README.tr.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · [日本語](README.ja.md)

Un kit de inicio de comercio electrónico de código abierto, pensado para herramientas de programación con IA. Elige país, tipo de negocio, idiomas, moneda, métodos de pago y envío, y obtén una tienda funcional que contiene solo esas partes.

**Estado: desarrollo inicial.** Una tienda para Arabia Saudí o Egipto funciona en local, con pago contra reembolso y panel de administración. Los pagos en línea, los transportistas y la CLI aún no están listos. El plan completo está en [IDEA.md](../../IDEA.md) (en árabe).

## Pruébalo

Requiere Node.js 22 o posterior. La base de datos está incluida; mantenla abierta en una segunda terminal.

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

La contraseña de administración está en `apps/store/.env`. Abre http://localhost:3000.

## Deja tu tienda en nuestras manos

El kit es gratuito. Si prefieres no administrar servidores, [CairoBase](https://cairobase.com) ofrece planes de pago:

- **Mantenimiento mensual:** alojamiento, actualizaciones, copias de seguridad y soporte para tu tienda.
- **Tienda alojada:** instalamos y gestionamos tu tienda por una cuota mensual, sin trabajo técnico por tu parte.

[**Contactar con CairoBase**](https://cairobase.com/en/contact/)

## Por qué

Crear tiendas con IA gasta tokens en regenerar siempre el mismo código: carrito, pedidos, inventario, pago y administración. AI Ecommerce Kit ofrece esas partes ya hechas, de modo que la IA solo hace falta para lo que diferencia a cada tienda.

## Cómo funcionará

1. Una CLI pregunta qué necesita tu tienda.
2. Monta el proyecto con código normal, sin gastar tokens de IA.
3. Tus elecciones se guardan en `store.config.ts`, y `AGENTS.md` indica a las herramientas de IA dónde está cada cosa.
4. Personalizas a partir de una tienda que ya funciona.

## Países e idiomas previstos

Primera versión: Arabia Saudí y después Egipto, en árabe e inglés, para tiendas de electrónica.

- **Países (22):** Egipto, Arabia Saudí, Emiratos Árabes Unidos, Kuwait, Catar, Marruecos, Estados Unidos, Reino Unido, Alemania, Francia, España, Italia, Turquía, Canadá, México, Brasil, India, Indonesia, China, Japón, Rusia, Australia
- **Idiomas (13):** inglés, árabe, francés, español, alemán, italiano, turco, portugués de Brasil, ruso, hindi, indonesio, chino simplificado, japonés

Consulta la [hoja de ruta](../../docs/COUNTRIES.md) para ver monedas, métodos de pago y orden de trabajo.

## Tecnologías

Next.js · Node.js · TypeScript · PostgreSQL

## Contribuir

Se agradece especialmente el conocimiento de las normas locales de pago, envío e impuestos. Consulta [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Créditos

Creado por [CairoBase](https://cairobase.com).

## Licencia

[MIT](../../LICENSE)
