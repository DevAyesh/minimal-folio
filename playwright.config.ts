import { defineConfig } from "@playwright/test";
const port = Number(process.env.PLAYWRIGHT_PORT || 3210);
const baseURL = `http://127.0.0.1:${port}`;
export default defineConfig({
  testMatch: "tests/**/*.spec.ts",
  workers: 1,
  use: { baseURL, reducedMotion: "reduce" },
  webServer: {
    command: `npm start -- -p ${port} -H 127.0.0.1`,
    url: baseURL,
    reuseExistingServer: true,
  },
  projects: [
    { name: "chrome", use: { browserName: "chromium", channel: "chrome" } },
    { name: "firefox", use: { browserName: "firefox" } },
    {
      name: "webkit",
      use: {
        browserName: "webkit",
        launchOptions: { executablePath: process.env.WEBKIT_PATH },
      },
    },
  ],
});
