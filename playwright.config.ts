import { defineConfig } from '@playwright/test';

const attachedReview = process.env.DS100_E2E_REVIEW_URL;
const review = attachedReview ?? 'http://127.0.0.1:32109';
const approvedFixture = 'http://127.0.0.1:32110';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60000,
  workers: 2,
  reporter: 'list',
  use: {
    browserName: 'chromium',
    actionTimeout: 10000,
    viewport: { width: 1440, height: 960 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'review', testMatch: ['review.spec.ts', 'pilot.spec.ts', 'm3-edge.spec.ts'], use: { baseURL: review } },
    { name: 'approved-fixture', testMatch: ['published.spec.ts', 'pilot.spec.ts'], use: { baseURL: approvedFixture } },
  ],
  webServer: [
    ...(!attachedReview ? [{
      command: 'npm run dev -- --hostname 127.0.0.1 --port 32109',
      url: review, timeout: 120000, reuseExistingServer: false,
      env: { NEXT_TELEMETRY_DISABLED: '1' }, gracefulShutdown: { signal: 'SIGTERM' as const, timeout: 5000 },
    }] : []),
    {
      command: 'node scripts/e2e-published.mjs 32110',
      url: approvedFixture, timeout: 180000, reuseExistingServer: false,
      gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
    },
  ],
});
