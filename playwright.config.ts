import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:8080',
    trace: 'on-first-retry'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] }
    }
  ],
  webServer: {
    command: 'node backend/dist/server.js',
    port: 8080,
    reuseExistingServer: true,
    timeout: 20_000,
    env: {
      NODE_ENV: 'production',
      PORT: '8080',
      CORS_ORIGIN: 'http://localhost:8080',
      AUTH_SESSION_SECRET: 'e2e-test-session-secret-at-least-32-chars-long'
    }
  }
});
