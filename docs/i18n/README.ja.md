# AI Ecommerce Kit

[English](../../README.md) · [العربية](README.ar.md) · [Français](README.fr.md) · [Español](README.es.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Türkçe](README.tr.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [简体中文](README.zh-CN.md) · **日本語**

AIコーディングツール向けに設計された、オープンソースのECスターターキットです。国、業種、言語、通貨、決済方法、配送方法を選ぶと、その部分だけを含む動作するストアが手に入ります。

**ステータス：開発初期。** サウジアラビアまたはエジプト向けのストアが、代金引換と管理画面付きでローカルで動作します。オンライン決済、配送業者との連携、CLIはまだ使えません。計画の全文は [IDEA.md](../../IDEA.md)（アラビア語）にあります。

## 試してみる

Node.js 22以降が必要です。データベースは付属しています。2つ目のターミナルで起動したままにしてください。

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

管理者パスワードは `apps/store/.env` にあります。http://localhost:3000 を開いてください。

## ストアの運用をお任せください

このキットは無料です。サーバーを管理したくない場合は、[CairoBase](https://cairobase.com) が有料プランを提供しています。

- **月額保守：** ストアのホスティング、アップデート、バックアップ、サポート。
- **ホスト型ストア：** 月額料金でストアの構築と運用を代行します。技術的な作業は不要です。

[**CairoBaseに問い合わせる**](https://cairobase.com/en/contact/)

## なぜ作るのか

AIでストアを作ると、カート、注文、在庫、チェックアウト、管理画面といった同じコードを何度も生成するためにトークンを消費します。AI Ecommerce Kitはこれらを完成した形で提供するため、AIが必要なのはストアごとの違いを作る部分だけになります。

## 仕組み（予定）

1. CLIがストアに必要なものを質問します。
2. AIのトークンを使わず、通常のコードでプロジェクトを組み立てます。
3. 選択内容は `store.config.ts` に保存され、`AGENTS.md` がAIツールに各部分の場所を伝えます。
4. 動作するストアからカスタマイズを始められます。

## 対応予定の国と言語

最初のバージョン：サウジアラビア、続いてエジプト。アラビア語と英語に対応し、家電・電子機器のストア向け。

- **国 (22)：** エジプト、サウジアラビア、アラブ首長国連邦、クウェート、カタール、モロッコ、アメリカ合衆国、イギリス、ドイツ、フランス、スペイン、イタリア、トルコ、カナダ、メキシコ、ブラジル、インド、インドネシア、中国、日本、ロシア、オーストラリア
- **言語 (13)：** 英語、アラビア語、フランス語、スペイン語、ドイツ語、イタリア語、トルコ語、ポルトガル語 (ブラジル)、ロシア語、ヒンディー語、インドネシア語、簡体中国語、日本語

通貨、決済方法、作業の順序は[ロードマップ](../../docs/COUNTRIES.md)をご覧ください。

## 技術スタック

Next.js · Node.js · TypeScript · PostgreSQL

## コントリビュート

現地の決済、配送、税金のルールに詳しい方を特に歓迎します。[CONTRIBUTING.md](../../CONTRIBUTING.md) をご覧ください。

## クレジット

[CairoBase](https://cairobase.com) が作成しました。

## ライセンス

[MIT](../../LICENSE)
