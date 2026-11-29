import { defineConfig } from '@playwright/test';

const origen = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: './pruebas/e2e',
  use: { baseURL: origen, browserName: 'chromium' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4321',
    url: origen,
  },
});
