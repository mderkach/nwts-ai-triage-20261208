import { defineConfig } from "@playwright/test";

const port = 3100;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "**/*.pw.mjs",
  workers: 1,
  use: { baseURL },
  webServer: {
    command: "node server.mjs",
    env: { PORT: String(port) },
    url: baseURL,
  },
});
