import type { BusinessPreset } from "@kit/core";

// Demo brands and products are fictional.
const std = { ar: "الإصدار الأساسي", en: "Standard" };

export const electronics: BusinessPreset = {
  id: "electronics",
  name: { ar: "إلكترونيات", en: "Electronics" },
  attributes: [
    { key: "brand", label: { ar: "العلامة التجارية", en: "Brand" }, required: true },
    { key: "model", label: { ar: "رقم الموديل", en: "Model" }, required: true },
    {
      key: "warrantyMonths",
      label: { ar: "الضمان (بالأشهر)", en: "Warranty (months)" },
      required: true,
      pattern: "\\d{1,3}",
      inputMode: "numeric",
    },
    { key: "keySpec", label: { ar: "أهم مواصفة", en: "Key spec" }, required: false },
    { key: "battery", label: { ar: "البطارية", en: "Battery" }, required: false },
    { key: "connectivity", label: { ar: "الاتصال", en: "Connectivity" }, required: false },
    { key: "inTheBox", label: { ar: "محتويات العلبة", en: "In the box" }, required: false },
  ],
  cardAttributes: ["brand", "keySpec"],
  demo: {
    categories: [
      { slug: "phones", name: { ar: "هواتف وأجهزة لوحية", en: "Phones and tablets" } },
      { slug: "computers", name: { ar: "كمبيوتر", en: "Computers" } },
      { slug: "audio", name: { ar: "صوتيات", en: "Audio" } },
      { slug: "accessories", name: { ar: "ملحقات", en: "Accessories" } },
    ],
    products: [
      {
        slug: "nura-x2-phone",
        category: "phones",
        name: { ar: "هاتف نورا X2", en: "Nura X2 phone" },
        description: {
          ar: "شاشة 6.5 بوصة وشريحتان، وبطارية تكفي يوم عمل كامل.",
          en: "A 6.5-inch display, dual SIM, and a battery that lasts a full working day.",
        },
        imageUrl: "/products/phone.svg",
        attributes: { brand: "Nura", model: "X2", warrantyMonths: "24", keySpec: "6.5″ OLED · 120 Hz", battery: "5000 mAh", connectivity: "5G, Wi-Fi 6, NFC", inTheBox: "USB-C" },
        variants: [
          { sku: "NUR-X2-128", label: { ar: "128 جيجابايت", en: "128 GB" }, price: 1299, stock: 14 },
          { sku: "NUR-X2-256", label: { ar: "256 جيجابايت", en: "256 GB" }, price: 1499, stock: 6 },
        ],
      },
      {
        slug: "nura-tab-11",
        category: "phones",
        name: { ar: "جهاز لوحي نورا 11", en: "Nura Tab 11" },
        description: {
          ar: "جهاز لوحي خفيف للدراسة والمشاهدة، يدعم القلم.",
          en: "A light tablet for study and streaming, with pen support.",
        },
        imageUrl: "/products/tablet.svg",
        attributes: { brand: "Nura", model: "T11", warrantyMonths: "24", keySpec: "11″ · 2K", battery: "8000 mAh", connectivity: "Wi-Fi 6" },
        variants: [{ sku: "NUR-T11", label: std, price: 1099, compareAtPrice: 1299, stock: 9 }],
      },
      {
        slug: "safa-book-14",
        category: "computers",
        name: { ar: "لابتوب صفا بوك 14", en: "Safa Book 14 laptop" },
        description: {
          ar: "لابتوب بوزن 1.3 كجم ولوحة مفاتيح عربية وإنجليزية مضيئة.",
          en: "A 1.3 kg laptop with a backlit Arabic and English keyboard.",
        },
        imageUrl: "/products/laptop.svg",
        attributes: { brand: "Safa", model: "SB14", warrantyMonths: "24", keySpec: "16 GB RAM · 14″", battery: "60 Wh", connectivity: "Wi-Fi 6E, USB-C ×2" },
        variants: [
          { sku: "SAF-SB14-512", label: { ar: "512 جيجابايت", en: "512 GB" }, price: 3299, stock: 5 },
          { sku: "SAF-SB14-1TB", label: { ar: "1 تيرابايت", en: "1 TB" }, price: 3799, stock: 3 },
        ],
      },
      {
        slug: "safa-view-27",
        category: "computers",
        name: { ar: "شاشة صفا فيو 27", en: "Safa View 27 monitor" },
        description: {
          ar: "شاشة 4K تشحن اللابتوب بكابل واحد.",
          en: "A 4K monitor that charges your laptop over a single cable.",
        },
        imageUrl: "/products/monitor.svg",
        attributes: { brand: "Safa", model: "SV27", warrantyMonths: "36", keySpec: "27″ · 4K", connectivity: "USB-C 65 W, HDMI" },
        variants: [{ sku: "SAF-SV27", label: std, price: 1249, stock: 7 }],
      },
      {
        slug: "rannan-headphones",
        category: "audio",
        name: { ar: "سماعة رأس رنّان", en: "Rannan headphones" },
        description: {
          ar: "سماعة رأس لاسلكية بعزل نشط للضوضاء.",
          en: "Wireless over-ear headphones with active noise cancelling.",
        },
        imageUrl: "/products/headphones.svg",
        attributes: { brand: "Rannan", model: "H1", warrantyMonths: "12", keySpec: "ANC · 40 mm", battery: "38 h", connectivity: "Bluetooth 5.4" },
        variants: [
          { sku: "RAN-H1-BLK", label: { ar: "أسود", en: "Black" }, price: 449, stock: 18 },
          { sku: "RAN-H1-SND", label: { ar: "رملي", en: "Sand" }, price: 449, stock: 0 },
        ],
      },
      {
        slug: "rannan-speaker",
        category: "audio",
        name: { ar: "مكبر صوت رنّان", en: "Rannan speaker" },
        description: {
          ar: "مكبر صوت محمول مقاوم للماء والغبار، مناسب للرحلات.",
          en: "A portable speaker that resists water and dust, ready for trips.",
        },
        imageUrl: "/products/speaker.svg",
        attributes: { brand: "Rannan", model: "S1", warrantyMonths: "12", keySpec: "20 W · IP67", battery: "16 h", connectivity: "Bluetooth 5.4" },
        variants: [{ sku: "RAN-S1", label: std, price: 229, compareAtPrice: 299, stock: 25 }],
      },
      {
        slug: "miqat-watch",
        category: "accessories",
        name: { ar: "ساعة ميقات الذكية", en: "Miqat smartwatch" },
        description: {
          ar: "ساعة ذكية لمتابعة النشاط والنوم مع تنبيهات الصلاة.",
          en: "A smartwatch for activity and sleep tracking, with prayer time alerts.",
        },
        imageUrl: "/products/watch.svg",
        attributes: { brand: "Miqat", model: "W3", warrantyMonths: "12", keySpec: "1.4″ AMOLED · GPS", battery: "10 d", connectivity: "Bluetooth 5.3" },
        variants: [{ sku: "MIQ-W3", label: std, price: 599, stock: 11 }],
      },
      {
        slug: "zad-power-bank",
        category: "accessories",
        name: { ar: "بطارية متنقلة زاد", en: "Zad power bank" },
        description: {
          ar: "تشحن الهاتف ثلاث مرات تقريبًا، وتدعم الشحن السريع.",
          en: "Charges a phone about three times, with fast charging.",
        },
        imageUrl: "/products/powerbank.svg",
        attributes: { brand: "Zad", model: "P20", warrantyMonths: "12", keySpec: "20000 mAh · 45 W", connectivity: "USB-C, USB-A" },
        variants: [{ sku: "ZAD-P20", label: std, price: 149.5, stock: 40 }],
      },
    ],
  },
};
