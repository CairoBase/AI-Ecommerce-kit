// Shows what a visitor downloads, and how quickly the server answers.
// Build and start the store first, then: npm run measure -- http://localhost:3000
import { gzipSync } from "node:zlib";

const JS_LIMIT_KB = 155;
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const kb = (bytes) => Math.round(bytes / 1024);
const sizes = new Map();

async function size(url) {
  if (!sizes.has(url)) sizes.set(url, gzipSync(Buffer.from(await (await fetch(url)).arrayBuffer())).length);
  return sizes.get(url);
}

async function measure(page) {
  const load = async () => (await fetch(page)).text();
  const html = await load();
  const total = async (pattern) => {
    const urls = new Set([...html.matchAll(pattern)].map((m) => new URL(m[1].replaceAll("&amp;", "&"), page).href));
    return (await Promise.all([...urls].map(size))).reduce((a, b) => a + b, 0);
  };
  const times = [];
  for (let i = 0; i < 50; i++) {
    const start = performance.now();
    await load();
    times.push(performance.now() - start);
  }
  return {
    "JavaScript (KB)": kb(await total(/<script(?![^>]*noModule)[^>]*src="([^"]+)"/g)),
    "CSS (KB)": kb(await total(/<link rel="stylesheet" href="([^"]+)"/g)),
    "HTML (KB)": kb(gzipSync(html).length),
    "Response (ms)": Number(times.sort((a, b) => a - b)[25].toFixed(1)),
  };
}

const home = (await fetch(base)).url;
const html = await (await fetch(home)).text();
const link = (part) => /href="([^"]+)"/.exec(html.slice(html.search(new RegExp(`href="/[a-z-]+/${part}/`))))?.[1];
const pages = { home, category: link("c"), product: link("product") };
const results = {};
for (const [name, address] of Object.entries(pages)) if (address) results[name] = await measure(new URL(address, home).href);
console.table(results);
const heaviest = Math.max(...Object.values(results).map((r) => r["JavaScript (KB)"]));
if (heaviest > JS_LIMIT_KB) {
  console.error(`JavaScript is over the ${JS_LIMIT_KB} KB limit.`);
  process.exit(1);
}
