import { defineConfig } from "@playwright/test";

const previewPort = 4182;
const previewUrl = `http://127.0.0.1:${previewPort}/`;
const deployedUrl = process.env.LOSKUTIYA_TEST_URL;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  use: {
    baseURL: deployedUrl ?? previewUrl,
    locale: "ru-RU",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: deployedUrl
    ? undefined
    : {
        command: `npm run preview -- --host 127.0.0.1 --port ${previewPort} --strictPort`,
        url: previewUrl,
      },
});
