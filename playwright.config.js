import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  timeout: 48000,
  workers: 2,
  use: {
    actionTimeout: 6500,
    baseURL: 'http://127.0.0.1:4190',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    launchOptions: {
      executablePath: process.env.CHROMIUM || undefined,
      args: ['--enable-unsafe-swiftshader'],
    },
  },
  webServer: {
    command: 'npm run preview -- --port 4190 --bypass-lock --strictPort --host 127.0.0.1',
    port: 4190,
    reuseExistingServer: false,
  },
})
