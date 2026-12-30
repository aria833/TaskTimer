import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:4193",
    channel: process.env.CI ? undefined : "chrome",
    reducedMotion: "reduce",
    actionTimeout: 5000,
  },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4193 --strictPort",
    url: "http://127.0.0.1:4193",
  },
});
