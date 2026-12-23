# Countries and languages

This is the roadmap, not a list of finished features. So far, Saudi Arabia and Egypt are implemented, in Arabic and English, with cash on delivery.

**Wave 1** ships in the first version. **Wave 2** and **Wave 3** follow, and a country can move up when a contributor offers to build and maintain it.

## Countries

"Decimals" is the number of decimal places in the currency. "Local methods to evaluate" lists candidates, to be checked against each provider's official documentation before work starts.

| Country | Code | Currency | Decimals | Default language | Local methods to evaluate | Wave |
|---|---|---|---|---|---|---|
| Saudi Arabia | SA | SAR | 2 | Arabic | mada, Moyasar, Tabby, Tamara | 1 |
| Egypt | EG | EGP | 2 | Arabic | Cash on delivery, Paymob, Fawry | 1 |
| United Arab Emirates | AE | AED | 2 | Arabic | Cards, Tabby, Tamara | 2 |
| Kuwait | KW | KWD | 3 | Arabic | KNET | 2 |
| Qatar | QA | QAR | 2 | Arabic | Cards | 2 |
| Morocco | MA | MAD | 2 | Arabic | Cash on delivery, CMI | 2 |
| United States | US | USD | 2 | English | Stripe, PayPal | 2 |
| United Kingdom | GB | GBP | 2 | English | Stripe, PayPal | 2 |
| Germany | DE | EUR | 2 | German | PayPal, Klarna, SEPA Direct Debit | 2 |
| France | FR | EUR | 2 | French | Cartes Bancaires, PayPal | 2 |
| Spain | ES | EUR | 2 | Spanish | Bizum, PayPal | 2 |
| Italy | IT | EUR | 2 | Italian | PayPal, Satispay | 2 |
| Türkiye | TR | TRY | 2 | Turkish | iyzico | 2 |
| Canada | CA | CAD | 2 | English | Stripe, Interac | 3 |
| Mexico | MX | MXN | 2 | Spanish | OXXO, Mercado Pago | 3 |
| Brazil | BR | BRL | 2 | Portuguese | Pix, Mercado Pago | 3 |
| India | IN | INR | 2 | Hindi | UPI, Razorpay | 3 |
| Indonesia | ID | IDR | 2 | Indonesian | Midtrans, Xendit | 3 |
| China | CN | CNY | 2 | Chinese (Simplified) | Alipay, WeChat Pay | 3 |
| Japan | JP | JPY | 0 | Japanese | Konbini, PayPay | 3 |
| Russia | RU | RUB | 2 | Russian | YooKassa | 3 |
| Australia | AU | AUD | 2 | English | Stripe, Afterpay | 3 |

Any store can enable more than one language, whatever its country. Tax rates are left out on purpose: each country preset must cite an official source and a review date.

## Languages

| Language | Code | Direction | Wave |
|---|---|---|---|
| Arabic | ar | RTL | 1 |
| English | en | LTR | 1 |
| French | fr | LTR | 2 |
| Spanish | es | LTR | 2 |
| German | de | LTR | 2 |
| Italian | it | LTR | 2 |
| Turkish | tr | LTR | 2 |
| Portuguese (Brazil) | pt-BR | LTR | 3 |
| Russian | ru | LTR | 3 |
| Hindi | hi | LTR | 3 |
| Indonesian | id | LTR | 3 |
| Chinese (Simplified) | zh-CN | LTR | 3 |
| Japanese | ja | LTR | 3 |
