# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Türkçe](README.tr.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · **简体中文** · [日本語](README.ja.md)

专为 AI 编程工具打造的开源电商入门套件。选择国家、行业、语言、货币、支付和配送方式，即可得到一个只包含这些部分的可运行商店。

**状态：早期开发。** 面向沙特阿拉伯或埃及的商店已可在本地运行，支持货到付款和管理后台。在线支付、快递对接和命令行工具尚未完成。完整计划见 [IDEA.md](../../IDEA.md)（阿拉伯语）。

## 试用

需要 Node.js 22 或更高版本。数据库已包含在内，请在第二个终端中保持运行。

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

管理员密码在 `apps/store/.env` 中。打开 http://localhost:3000。

## 把商店交给我们运营

本套件免费。如果你不想管理服务器，[CairoBase](https://cairobase.com) 提供付费方案：

- **每月维护：** 为你的商店提供托管、更新、备份和支持。
- **托管商店：** 按月付费，由我们搭建并运行你的商店，你无需处理任何技术工作。

[**联系 CairoBase**](https://cairobase.com/en/contact/)

## 为什么

用 AI 搭建商店时，大量 token 被用来反复生成相同的购物车、订单、库存、结账和后台代码。AI Ecommerce Kit 提供这些现成的部分，AI 只需处理让每家商店与众不同的内容。

## 工作方式

1. 命令行工具询问你的商店需要什么。
2. 它用普通代码组装项目，不消耗任何 AI token。
3. 你的选择保存在 `store.config.ts` 中，`AGENTS.md` 则告诉 AI 工具各部分的位置。
4. 你从一个可运行的商店开始定制。

## 计划支持的国家和语言

第一版：先支持沙特阿拉伯，然后是埃及，提供阿拉伯语和英语，面向电子产品商店。

- **国家 (22)：** 埃及、沙特阿拉伯、阿拉伯联合酋长国、科威特、卡塔尔、摩洛哥、美国、英国、德国、法国、西班牙、意大利、土耳其、加拿大、墨西哥、巴西、印度、印度尼西亚、中国、日本、俄罗斯、澳大利亚
- **语言 (13)：** 英语、阿拉伯语、法语、西班牙语、德语、意大利语、土耳其语、巴西葡萄牙语、俄语、印地语、印度尼西亚语、简体中文、日语

货币、支付方式和开发顺序见[路线图](../../docs/COUNTRIES.md)。

## 技术栈

Next.js · Node.js · TypeScript · PostgreSQL

## 参与贡献

特别欢迎熟悉当地支付、配送和税务规则的贡献者。请参阅 [CONTRIBUTING.md](../../CONTRIBUTING.md)。

## 致谢

由 [CairoBase](https://cairobase.com) 创建。

## 许可证

[MIT](../../LICENSE)
