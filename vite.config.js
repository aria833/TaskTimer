import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const headers = {
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "frame-ancestors 'self'",
};

export default defineConfig({
  base: "./",
  server: { headers },
  preview: { headers },
  plugins: [{
    name: "public-file-allowlist",
    apply: "build",
    generateBundle() {
      const files = [
        "_headers", "theme.js",
        "partners.html", "partners.js", "assets/android-chrome-192x192.png",
        "assets/android-chrome-512x512.png", "assets/apple-touch-icon.png",
        "assets/favicon-16x16.png", "assets/favicon-32x32.png", "assets/favicon.ico",
        "assets/og-cover.png", "assets/site.webmanifest",
      ];
      for (const fileName of files) {
        this.emitFile({ type: "asset", fileName, source: readFileSync("public/" + fileName) });
      }
    },
  }],
  build: {
    copyPublicDir: false,
    rolldownOptions: {
      input: ["index.html", "privacy.html"],
    },
  },
});
