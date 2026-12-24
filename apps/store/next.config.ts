import path from "node:path";
import type { NextConfig } from "next";
import store from "./store.config";

const config: NextConfig = {
  poweredByHeader: false,
  // Room for a 4 MB product picture and the rest of its form.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  transpilePackages: ["@kit/core", "@kit/db", "@kit/locales", "@kit/payments", "@kit/presets", "@kit/shipping"],
  turbopack: { root: path.join(import.meta.dirname, "../..") },
  async redirects() {
    return [
      { source: "/", destination: `/${store.defaultLocale}`, permanent: false },
      { source: "/admin", destination: `/${store.defaultLocale}/admin`, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          // Order links work like passwords, so do not leak them to other sites.
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
      // The home page editor shows its preview in a frame.
      { source: "/:locale/preview", headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
    ];
  },
};

export default config;
