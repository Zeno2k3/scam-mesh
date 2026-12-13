import { defineConfig } from '@playwright/test';

// Browser binary: override with E2E_CHROMIUM=/path/to/chrome. Default: cached Chromium on Linux; installed Chrome on Windows.
const executablePath =
  process.env.E2E_CHROMIUM ??
  (process.platform === 'win32'
    ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
    : `${process.env.HOME}/.cache/ms-playwright/chromium-1243/chrome-linux64/chrome`);

export default defineConfig({
  testDir: './specs',
  globalSetup: './global-setup.ts',
  workers: 1,
  fullyParallel: false,
  timeout: 90_000,
  reporter: [['list']],
  use: { launchOptions: { executablePath, args: ['--no-sandbox'] } },
});
