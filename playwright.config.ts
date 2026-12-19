import { defineConfig, devices } from "@playwright/test"
const baseURL = process.env.TEST_URL || "http://127.0.0.1:3100"
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45000,
  expect: { timeout: 15000 },
  workers: 2,
  use: {
    baseURL,
    trace: "retain-on-failure",
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH,
      args: ["--enable-unsafe-swiftshader"],
    },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 5"] } },
  ],
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "pnpm start -H 127.0.0.1 -p 3100",
        url: baseURL + "/kk",
        reuseExistingServer: false,
      },
})
