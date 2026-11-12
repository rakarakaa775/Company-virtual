import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";
const isCI = Boolean(process.env.CI);

export default defineConfig({
  forbidOnly: isCI,
  fullyParallel: true,
  reporter: isCI ? [["github"], ["list"]] : "list",
  retries: isCI ? 2 : 0,
  testDir: "./tests/e2e",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    reuseExistingServer: !isCI,
    timeout: 120_000,
    url: baseURL,
  },
});
