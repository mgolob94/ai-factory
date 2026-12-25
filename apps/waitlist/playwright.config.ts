import { defineConfig, devices } from "@playwright/test";

const port = 3100;

// Set PLAYWRIGHT_CHROMIUM_PATH to use a browser other than the one Playwright downloads.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined;

// Start every run from an empty database. Part of the server command: workers also load this file.
const resetDatabase = `node -e "for (const s of ['', '-journal', '-wal', '-shm']) require('fs').rmSync('.data/e2e.db' + s, { force: true })"`;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure", launchOptions: { executablePath } },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } } },
  ],
  webServer: {
    command: `${resetDatabase} && npm run build && npm run start -- -p ${port}`,
    url: `http://localhost:${port}/sl`,
    env: { DATABASE_PATH: ".data/e2e.db" },
    timeout: 180_000,
  },
});
