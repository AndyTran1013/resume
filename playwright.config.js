import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4661/resume/'

export default defineConfig({
  testDir: './e2e',
  use: { baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4661 --strictPort',
    url: baseURL,
  },
})
