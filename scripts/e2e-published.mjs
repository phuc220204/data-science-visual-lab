import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const parent = realpathSync(tmpdir());
const sandbox = process.env.DS100_E2E_SANDBOX;
if (!sandbox || dirname(realpathSync(sandbox)) !== parent || !basename(sandbox).startsWith('ds100-e2e-')) {
  throw new Error('Start the publication test via npm run test:e2e');
}
const port = process.argv[2] ?? '32110';
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' };
let child;
let stopping = false;

function run(args) {
  return new Promise((resolveRun, rejectRun) => {
    child = spawn(process.execPath, args, { cwd: sandbox, env, stdio: 'inherit' });
    child.on('error', rejectRun);
    child.on('exit', code => {
      child = undefined;
      if (code === 0 || stopping) resolveRun();
      else rejectRun(new Error(`E2E fixture process exited with code ${code}`));
    });
  });
}

for (const event of ['SIGINT', 'SIGTERM']) {
  process.on(event, () => {
    stopping = true;
    if (child) child.kill();
  });
}

{
  for (const entry of ['src', 'scripts', 'raw_docs', 'public', 'node_modules', 'tsconfig.json', 'next-env.d.ts',
    'next.config.ts', 'package.json', 'package-lock.json', 'tailwind.config.ts', 'postcss.config.mjs']) {
    cpSync(join(root, entry), join(sandbox, entry), { recursive: true, dereference: true });
  }
  mkdirSync(join(sandbox, 'docs'));
  cpSync(join(root, 'docs/curriculum.plan.json'), join(sandbox, 'docs/curriculum.plan.json'));

  // Review lessons get temporary approval only inside the disposable test build.
  const lessonDir = join(sandbox, 'src/data/lessons');
  const approvals = readdirSync(lessonDir).filter(name => /^topic-(?:0[1-9]|[1-9][0-9]|100)\.json$/.test(name)).flatMap(name => {
    const path = join(lessonDir, name);
    const code = name.slice(6, -5);
    const bundle = JSON.parse(readFileSync(path, 'utf8'));
    if (bundle.lesson.status !== 'review') return [];
    bundle.lesson.status = 'published';
    writeFileSync(path, JSON.stringify(bundle));
    return {
      lessonId: bundle.lesson.id, lessonRevision: bundle.lesson.revision,
      decision: 'approved', coverageApproved: true, reviewedBy: 'Isolated E2E fixture',
      reviewedOn: '2026-11-25', evidenceRefs: ['fixture.m3'], competencyInventoryRef: `fixture.topic${code}`,
    };
  });
  writeFileSync(join(sandbox, 'src/data/lessons/publications.json'), JSON.stringify(approvals));

  await run(['node_modules/tsx/dist/cli.mjs', 'scripts/build-content.ts']);
  await run(['node_modules/tsx/dist/cli.mjs', 'scripts/validate-content.ts']);
  await run(['node_modules/next/dist/bin/next', 'build']);
  if (!stopping) await run(['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', port]);
}
