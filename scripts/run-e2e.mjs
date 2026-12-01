import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';

const parent = realpathSync(tmpdir());
const sandbox = mkdtempSync(join(parent, 'ds100-e2e-'));

try {
  const result = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', ...process.argv.slice(2)], {
    stdio: 'inherit',
    env: { ...process.env, DS100_E2E_SANDBOX: sandbox, NEXT_TELEMETRY_DISABLED: '1' },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  if (existsSync(sandbox)) {
    const actual = realpathSync(sandbox);
    if (dirname(actual) !== parent || !basename(actual).startsWith('ds100-e2e-')) {
      throw new Error('Unexpected E2E sandbox path');
    }
    rmSync(actual, { recursive: true, force: true, maxRetries: 4, retryDelay: 250 });
  }
}
